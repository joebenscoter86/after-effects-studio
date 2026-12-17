// Browser-only recorder. Captures the local canvas and attached guide track.
// The clock is the same media element that drives both picture and captions.
// No microphone, screen permissions, network, worker or file handles.
export function proxyRecorder(screen, audio, rate) {
  let sound;
  return async function start() {
    if (!window.MediaRecorder || !screen.captureStream) throw new Error('This browser cannot record a canvas.');
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 640 / Math.max(screen.width, screen.height));
    canvas.width = Math.round(screen.width * scale / 2) * 2;
    canvas.height = Math.round(screen.height * scale / 2) * 2;
    const ctx = canvas.getContext('2d');
    const voice = audio && !audio.muted;
    const mimeType = (voice ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2'] :
      ['video/mp4;codecs=avc1.42E01E','video/webm;codecs=vp8'])
      .find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType) throw new Error(voice ? 'Audio export needs H.264 and AAC. Mute to save a silent proxy.' :
      'No supported video encoder in this browser.');
    if (voice) {
      if (!window.AudioContext) throw new Error('This browser cannot include the guide audio.');
      if (!sound) {
        const context = new AudioContext();
        const input = context.createMediaElementSource(audio);
        const output = context.createMediaStreamDestination();
        input.connect(context.destination);
        input.connect(output);
        sound = {context, output};
      }
      await sound.context.resume();
    }
    // Sample after each new picture. An independent capture timer can skip a
    // drawing even when the player has presented every frame on time.
    let stream = canvas.captureStream(0);
    const track = stream.getVideoTracks()[0];
    const manual = typeof track.requestFrame === 'function';
    if (!manual) {
      track.stop();
      stream = canvas.captureStream(rate[0] / rate[1]);
    }
    const copy = () => {
      ctx.drawImage(screen, 0, 0, canvas.width, canvas.height);
      if (manual) track.requestFrame();
    };
    if (voice) stream.addTrack(sound.output.stream.getAudioTracks()[0].clone());
    const close = () => stream.getTracks().forEach(track => track.stop());
    const chunks = [];
    let recorder;
    try {
      recorder = new MediaRecorder(stream, {mimeType, videoBitsPerSecond:1_800_000});
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.start();
      copy();
    } catch (error) {
      close();
      throw error;
    }
    return {
      copy,
      finish() {
        return new Promise((resolve,reject) => {
          recorder.onstop = () => {
            close();
            if (!chunks.length) return reject(new Error('The browser returned no video.'));
            const type = mimeType.split(';')[0];
            resolve({blob:new Blob(chunks,{type}), extension:type.split('/')[1]});
          };
          if (recorder.state === 'inactive') {
            close();
            reject(new Error('The browser encoder stopped early.'));
          } else recorder.stop();
        });
      }
    };
  };
}
