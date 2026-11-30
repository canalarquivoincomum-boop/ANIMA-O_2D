#!/usr/bin/env python3
"""Desenho de som do Short (sintetizado): drone tenso, batimento, impacto em cada corte com glitch, riser antes do final e cauda que fecha o loop.
uso: python3 make_sfx_short.py shots.json voz.mp3 saida.wav"""
import sys, json, subprocess, numpy as np, wave
SR = 44100
shots = json.load(open(sys.argv[1])); out = sys.argv[3]
raw = subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[2],'-ar',str(SR),'-ac','1','-f','s16le','-'],capture_output=True).stdout
voice = np.frombuffer(raw, dtype=np.int16).astype(np.float32)/32768
DUR = len(voice)/SR + 0.4; n = int(DUR*SR); voice = np.pad(voice,(0,n-len(voice)))[:n]
rng = np.random.default_rng(11); t = np.arange(n)/SR; bed = np.zeros(n,np.float32); fx = np.zeros(n,np.float32)
def add(buf,x,at,g=1.0):
    i=int(at*SR)
    if i>=n or i<0: return
    x=x[:n-i]; buf[i:i+len(x)]+=x*g
def env(L,a=0.003,d=0.3): tt=np.arange(int(L*SR))/SR; return np.minimum(1,tt/a)*np.exp(-tt/d)
def boom(f0=60,L=0.9,d=0.25): tt=np.arange(int(L*SR))/SR; return np.sin(2*np.pi*(f0*(1+1.8*np.exp(-tt*16)))*tt)*env(L,0.002,d)
def click(L=0.05): return (rng.standard_normal(int(L*SR))*env(L,0.0004,0.01)*0.5).astype(np.float32)
def glitch(L=0.16):
    tt=np.arange(int(L*SR))/SR; f=rng.integers(400,2200); return (np.sign(np.sin(2*np.pi*f*tt))*(rng.random(len(tt))>0.5)*np.exp(-tt/0.05)*0.3).astype(np.float32)
def whoosh(L=0.35):
    x=rng.standard_normal(int(L*SR)).astype(np.float32); k=np.linspace(0,1,len(x))
    X=np.fft.rfft(x); fr=np.linspace(0,1,len(X)); X*=np.exp(-((fr-0.1-0.35*0.5)/0.16)**2); y=np.fft.irfft(X,len(x)); y/=np.abs(y).max()+1e-9
    return (y*np.sin(np.pi*k)**1.5*0.6).astype(np.float32)
def riser(L): tt=np.arange(int(L*SR))/SR; k=tt/L; return ((rng.standard_normal(len(tt))*0.18*k+np.sin(2*np.pi*(180+1500*k**2)*tt)*0.15*k)*k).astype(np.float32)
# cama: drone em 2 notas, sobe de leve; tremolo lento
d=(np.sin(2*np.pi*49*t)+0.7*np.sin(2*np.pi*49.5*t)+0.4*np.sin(2*np.pi*98.7*t)+0.25*np.sin(2*np.pi*73.4*t))*(0.6+0.4*np.sin(2*np.pi*0.13*t))*np.minimum(1,t/1.0)*0.13
bed+=d.astype(np.float32)
# batimento no gancho e na reviravolta
for a in (0.0,0.38,1.1,1.48): add(fx,boom(50,0.35,0.08),a,0.9)
for s in shots:
    a=s['t0']
    if a<0.05: continue
    if s['tr']=='g': add(fx,glitch(),a,0.9); add(fx,whoosh(0.3),max(0,a-0.12),0.5); add(fx,boom(75,0.45,0.1),a,0.55)
    elif s['tr']=='x': add(fx,whoosh(0.45),max(0,a-0.2),0.45)
    for e in s['emph']: add(fx,boom(58,0.9,0.22),e['t'],0.95); add(fx,click(),e['t'],0.8); add(fx,glitch(0.2),e['t'],0.6)
    if s['count']:
        for k in range(5): add(fx,click(0.04),s['count']['t']+k*0.12,0.5)
last=shots[-1]['t0']; add(fx,riser(last-0.1-(last-1.4)),last-1.4,0.8); add(fx,boom(42,2.5,0.8),last,1.1)
# ducking
ve=np.abs(voice); k=int(0.05*SR); ve=np.convolve(ve,np.ones(k)/k,mode='same'); ve=np.convolve(ve/(ve.max()+1e-9),np.ones(int(0.2*SR))/int(0.2*SR),mode='same')
duck=1-0.7*np.clip(ve*3,0,1)
mix=voice+(bed*duck*1.0+fx*(0.5+0.5*duck))*0.38
# cauda que volta ao começo: ultimos 0,35s com o drone em fade (loop)
mix*=np.where(t>DUR-0.3,np.clip((DUR-t)/0.3,0,1),1.0)
mix=np.tanh(mix*1.1)/np.tanh(1.1); mix=mix/np.abs(mix).max()*0.93
with wave.open(out,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes())
print('ok',out,'dur %.2f'%DUR,'rms voz %.3f fx %.3f'%(np.sqrt((voice**2).mean()),np.sqrt(((bed*duck+fx)**2).mean())))
