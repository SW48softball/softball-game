#!/usr/bin/env python3
"""split_post.py (one-time, after split_build.js): adds window.__AV (per-file hash for player pictures) and the
assetHashes list to index.html, and points the player loaders at it.  Usage: python3 tools/split_post.py outDir"""
import sys, os
D=sys.argv[1]
def rp(f,a,b,n=1):
    p=os.path.join(D,f); s=open(p,encoding='utf-8').read(); assert s.count(a)==n,(f,s.count(a),a[:70]); open(p,'w',encoding='utf-8').write(s.replace(a,b))
# helper + list, right after the bootlog script (first 16 KB keep the version marker)
rp('index.html','<script id="dbReplayHead">',
   "<script>/* cleanup 2026-12-14: player picture files load by content hash (tools/ship.py), so a new game version re-downloads only pictures that changed */ window.__AV=function(p){ var H=window.__ASSET_H, h=H&&H[p]; return h?'?h='+h:'?v=518'; };</script>"
   '<script id="assetHashes">window.__ASSET_H={};</script>'
   '<script id="dbReplayHead">')
rp('js/batter-screen.js',"'players/rw_'+k+'.js?v=518'","'players/rw_'+k+'.js'+window.__AV('players/rw_'+k+'.js')")
rp('js/bat-colors.js',"'players/rw_'+k+'_bat.js?v=518'","'players/rw_'+k+'_bat.js'+window.__AV('players/rw_'+k+'_bat.js')")
print('split_post done')
rp('js/sandbox-derby-ui.js',"'players/stance_thumbs.js?v=518'","'players/stance_thumbs.js'+window.__AV('players/stance_thumbs.js')")
rp('js/sandbox-derby-ui.js',"'players/photos.js?v=518'","'players/photos.js'+window.__AV('players/photos.js')")
print('loaders use __AV')
