import type {AudioGenerationProvider, GenerationRequest, GeneratedAudio} from './types';

/** Provider boundary: implement this interface for a real vendor. No fake audio is returned. */
export class UnconfiguredAudioProvider implements AudioGenerationProvider {
  readonly name = 'unconfigured';
  async generate(_input: GenerationRequest, _signal?: AbortSignal): Promise<GeneratedAudio[]> {
    throw new Error('A real audio generation provider is not configured. Add server-side provider credentials and an adapter first.');
  }
}

export function getAudioProvider(): AudioGenerationProvider {
  // Replace with an adapter selected from validated server-side configuration.
  return new UnconfiguredAudioProvider();
}
