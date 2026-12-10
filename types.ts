export type AudioCategory = 'cinematic'|'foley'|'nature'|'scifi'|'ambience'|'ui';
export type GenerationRequest = {prompt:string; durationSeconds:number; variations:number; category:AudioCategory; locale:'fa'|'en'};
export type GeneratedAudio = {id:string; storageKey:string; durationSeconds:number; mimeType:string; provider:string};
export interface AudioGenerationProvider {
  readonly name: string;
  generate(input: GenerationRequest, signal?: AbortSignal): Promise<GeneratedAudio[]>;
}
