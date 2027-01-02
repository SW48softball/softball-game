#!/usr/bin/env python3
"""Saves site/data/snapshot.json: the same leaderboard data the website reads live.
The page shows it only if the live database can't be reached. Run: python3 -I site/tools/snapshot.py"""
import json, os, time, urllib.request
K = 'AIzaSyB6kiWz2bmejHpzRk2XfyRlwkSnWBin-Z0'; DB = 'https://dws-slowpitch-27-default-rtdb.firebaseio.com'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'snapshot.json')
def post(u, d):
    r = urllib.request.Request(u, json.dumps(d).encode(), {'Content-Type': 'application/json', 'Referer': 'https://play.dwslowpitch.com/'})
    return json.load(urllib.request.urlopen(r))
tok = post('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + K, {'returnSecureToken': True})['idToken']
def g(p, q=''): return json.load(urllib.request.urlopen(DB + '/' + p + '.json?auth=' + tok + q))
try:
    st, pub = g('siteConfig/stats') or {}, g('siteConfig/pub') or {}
    res = g('results', '&orderBy="at"&limitToLast=150') or {}
    rate = {k: g('users', '&orderBy="elo/%s/r"&limitToLast=60' % k) or {} for k in ('off', 'derby')}
    night = {k: v for k, v in (g('results', '&orderBy="official"&equalTo=true&limitToFirst=60') or {}).items() if not k.startswith('H')}
    running = sum(1 for v in (g('events', '&orderBy="created"&endAt=%d&limitToLast=300' % ((time.time() + 900) * 1000)) or {}).values() if isinstance(v, dict) and v.get('status') in ('running', 'open'))
    import datetime, zoneinfo
    dk = datetime.datetime.now(zoneinfo.ZoneInfo('America/New_York')).strftime('%Y%m%d')
    try: dv = g('daily/' + dk) or {}
    except Exception: dv = {}
    daily = {'day': dk, 'rows': [x for k, x in dv.items() if not k.startswith('_') and isinstance(x, dict)]}
    people = sum(1 for p in (g('presence') or {}).values() if isinstance(p, dict) and time.time() * 1000 - (p.get('t') or 0) < 40 * 60e3)   # older rows: people who left
finally:
    try: post('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + K, {'idToken': tok})
    except Exception: pass
def slim(eid, r):
    rows = sorted(((x.get('n', '?'), x.get('hr', 0) or 0, x.get('lg', 0) or 0, x.get('lh', ''), x.get('p', 99)) for x in (r.get('rows') or {}).values()), key=lambda t: t[4])
    return {'id': eid, 'at': r.get('at'), 'name': r.get('name', ''), 'pk': (r.get('pk') or '').replace('Deaconess', 'Evansville'), 'off': bool(r.get('official')), 'N': r.get('N', 0),
            'champ': (r.get('champ') or {}).get('n'), 'rows': [list(t[:4]) for t in rows]}
out = {'saved': max(st.get('at', 0), pub.get('at', 0)), 'stats': st, 'pub': pub, 'people': people, 'running': running, 'daily': daily,
       'results': sorted((slim(k, v) for k, v in res.items() if isinstance(v, dict)), key=lambda r: r['at'] or 0),
       'nightly': [slim(k, v) for k, v in night.items() if isinstance(v, dict)],
       'rate': {k: sorted(([v.get('name'), round(v['elo'][k]['r']), v['elo'][k].get('n', 0)] for v in d.values() if v.get('name') and v.get('elo', {}).get(k, {}).get('r') is not None and v['elo'][k].get('n', 0) >= 10), key=lambda t: -t[1])[:10] for k, d in rate.items()}}
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
print('saved', OUT, os.path.getsize(OUT), 'bytes,', len(out['results']), 'results')
