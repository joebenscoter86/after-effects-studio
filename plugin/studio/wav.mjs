// Parse RIFF chunks instead of assuming the data begins at byte 44.
export function readPcm16(wav, hz, samples) {
  const tag = i => wav.toString('ascii', i, i + 4);
  if (!Buffer.isBuffer(wav) || wav.length < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE' ||
      wav.readUInt32LE(4) + 8 !== wav.length) throw new TypeError('Malformed WAV data.');
  let block, size, offset;
  for (let i = 12; i + 8 <= wav.length;) {
    const length = wav.readUInt32LE(i + 4);
    if (i + 8 + length > wav.length) throw new TypeError('Truncated WAV data.');
    if (tag(i) === 'fmt ') {
      if (block || length < 16 || wav.readUInt16LE(i + 8) !== 1 ||
          ![1,2].includes(wav.readUInt16LE(i + 10)) || wav.readUInt32LE(i + 12) !== hz ||
          wav.readUInt16LE(i + 22) !== 16) throw new TypeError('Use 16-bit PCM WAV at ' + hz + ' Hz.');
      block = wav.readUInt16LE(i + 10) * 2;
      if (wav.readUInt16LE(i + 20) !== block || wav.readUInt32LE(i + 16) !== block * hz) {
        throw new TypeError('Invalid WAV channel alignment.');
      }
    }
    if (tag(i) === 'data') {
      if (size !== undefined) throw new TypeError('Use one continuous audio stream.');
      size = length;
      offset = i + 8;
    }
    i += 8 + length + (length & 1);
  }
  if (!block || size !== samples * block) throw new TypeError('WAV length must equal the entire cut (' + samples + ' samples).');
  return {channels:block / 2, pcm:wav.subarray(offset, offset + size)};
}

export function writePcm16(pcm, hz, channels) {
  const bytes = pcm.length * 2;
  const wav = Buffer.alloc(44 + bytes);
  wav.write('RIFF',0);
  wav.writeUInt32LE(36 + bytes,4);
  wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);
  wav.writeUInt16LE(1,20);
  wav.writeUInt16LE(channels,22);
  wav.writeUInt32LE(hz,24);
  wav.writeUInt32LE(hz * channels * 2,28);
  wav.writeUInt16LE(channels * 2,32);
  wav.writeUInt16LE(16,34);
  wav.write('data',36);
  wav.writeUInt32LE(bytes,40);
  for (let i = 0; i < pcm.length; i++) wav.writeInt16LE(pcm[i],44 + 2*i);
  return wav;
}
