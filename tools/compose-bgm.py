"""Original ambient composition: Astral Library. Requires numpy, scipy, ffmpeg.
Generates a seamless 96-second stereo loop by circular placement and reverb.
No sampled or third-party material."""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write
from pathlib import Path
import subprocess, tempfile
sr=32000; duration=96; n=sr*duration
rng=np.random.default_rng(731)
mix=np.zeros((n,2), np.float32)
def hz(m): return 440*2**((m-69)/12)
def add(t,s,p=0):
    i=round(t*sr)%n
    v=np.asarray(s,dtype=np.float32)
    L=np.sqrt((1-p)/2); R=np.sqrt((1+p)/2)
    j=min(len(v),n-i)
    mix[i:i+j,0]+=v[:j]*L; mix[i:i+j,1]+=v[:j]*R
    if j<len(v):
        mix[:len(v)-j,0]+=v[j:]*L; mix[:len(v)-j,1]+=v[j:]*R
# Quiet, open D minor / modal harmonies; 16 six-second bars, two 48s phrases.
chords=[[38,45,53,60,64],[34,41,50,57,60],[36,43,48,55,62],[33,45,52,55,60],
        [38,45,53,57,64],[41,48,53,60,67],[34,41,50,57,60],[33,45,52,57,62],
        [38,45,53,60,64],[36,43,52,55,62],[34,41,50,57,65],[33,45,52,55,60],
        [38,45,53,57,64],[41,48,53,60,65],[34,41,50,57,64],[33,45,52,57,62]]
for k,ch in enumerate(chords):
    # Each pad spans neighboring bars with gradual raised-cosine edges.
    tt=np.arange(int(sr*10.2))/sr
    env=np.sin(np.pi*np.minimum(tt/3.0,1)/2)**2*np.sin(np.pi*np.minimum((10.2-tt)/3.5,1)/2)**2
    for j,m in enumerate(ch):
        f=hz(m); phase=rng.uniform(0,6.28); drift=.35*np.sin(2*np.pi*(.11+j*.022)*tt+phase)
        tone=(np.sin(2*np.pi*f*tt+drift+phase)+.18*np.sin(2*np.pi*f*2.001*tt+phase)+.07*np.sin(2*np.pi*f*3*tt+drift))
        # soft doubled string/air texture, gentle stereo positioning
        tone+=.25*np.sin(2*np.pi*f*1.0015*tt+phase+1.4)
        add(k*6-1.9,tone*env*(.028 if j<2 else .017),p=(-1)**j*(.18+j*.06))
# Original phrases: single soft felt-key / celesta notes with sparse answering notes.
motifs=[[69,72,76],[74,69],[67,72,74],[64,69],[69,76,72],[72,77],[74,69,65],[64,69,71],
        [69,72,76],[67,71,74],[65,69,74],[64,67],[69,76,77],[72,69],[65,72,69],[67,64]]
for k,notes in enumerate(motifs):
    for j,m in enumerate(notes):
        tt=np.arange(int(sr*5.7))/sr; f=hz(m)
        env=(1-np.exp(-tt/.023))*np.exp(-tt/1.28)
        tone=np.sin(2*np.pi*f*tt)+.25*np.sin(2*np.pi*f*2.001*tt)*np.exp(-tt/.55)+.07*np.sin(2*np.pi*f*3.006*tt)*np.exp(-tt/.35)
        add(k*6+[.8,2.5,4.15][j]+rng.uniform(-.035,.035),tone*env*(.053 if j==0 else .042),p=(-1)**(k+j)*.28)
    if k%2==0:
        tt=np.arange(sr*5)/sr; f=hz(chords[k][1]+12)
        tone=(np.sin(2*np.pi*f*tt)+.16*np.sin(2*np.pi*f*2.002*tt))*(1-np.exp(-tt/.06))*np.exp(-tt/1.1)
        add(k*6+3.3,tone*.033,p=-.36)
# Quiet stereo diffusion, circular delays prevent any hard seam.
dry=mix.copy()
for k in range(44):
    delay=int(sr*(.08+.059*k+rng.uniform(.001,.038)))
    gain=.042*np.exp(-k/15)
    for c in [0,1]:
        mix[:,c]+=np.roll(dry[:,(c+k)%2],delay+c*int(sr*.027))*gain
sos=butter(2,6200,fs=sr,output='sos')
mix=sosfilt(sos,np.concatenate([mix[-sr:],mix],axis=0),axis=0)[sr:]
mix*=.55/max(np.max(np.abs(mix)),.001)
out=Path(__file__).resolve().parents[1]/'assets/audio/bgm/astral-library.mp3'
with tempfile.TemporaryDirectory() as tmp:
    wav=Path(tmp)/'astral.wav';write(wav,sr,(np.clip(mix,-1,1)*32767).astype(np.int16))
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','128k',str(out)],check=True)
print(out)
