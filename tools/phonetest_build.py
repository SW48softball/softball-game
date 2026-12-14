#!/usr/bin/env python3
"""phonetest_build.py OUTDIR: make a stand-alone phone test folder from this branch, to be added to the live site WITHOUT
changing any live file. OUTDIR gets phonetest/ (index.html with <base href="../">, the changed js/ files, test.html)
and phone/ (the phone picture copies). Every other file (players, parks, sounds, media, lib, unchanged js) is the live one."""
import sys, os, re, shutil, subprocess, json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT=sys.argv[1]
ch=subprocess.run(['git','diff','--name-only','origin/main','HEAD','--','js/'],cwd=ROOT,capture_output=True,text=True).stdout.split()
T=os.path.join(OUT,'phonetest'); os.makedirs(os.path.join(T,'js'),exist_ok=True)
s=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read()
s='<base href="../">'+s
for f in ch:
    shutil.copy(os.path.join(ROOT,f),os.path.join(T,f)); s=s.replace('<script src="'+f+'?','<script src="phonetest/'+f+'?')
open(os.path.join(T,'index.html'),'w',encoding='utf-8').write(s)
t=open(os.path.join(ROOT,'phone','test.html'),encoding='utf-8').read().replace("'../index.html?","'index.html?")
open(os.path.join(T,'test.html'),'w',encoding='utf-8').write(t)
json.dump({'name':"DW's Slowpitch 27 phone test",'short_name':'Slowpitch Test','start_url':'test.html','scope':'./','display':'fullscreen','orientation':'landscape','background_color':'#0b1220','theme_color':'#0b1220','icons':[{'src':'../icons/icon-192.png','sizes':'192x192','type':'image/png'},{'src':'../icons/icon-512.png','sizes':'512x512','type':'image/png'}]},open(os.path.join(T,'manifest.json'),'w'),indent=1)
if os.path.exists(os.path.join(OUT,'phone')): shutil.rmtree(os.path.join(OUT,'phone'))
shutil.copytree(os.path.join(ROOT,'phone'),os.path.join(OUT,'phone'),ignore=shutil.ignore_patterns('test.html','.sources.json'))
print('changed js:',ch)
