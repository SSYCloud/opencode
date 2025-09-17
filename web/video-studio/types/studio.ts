export interface PromptTemplate {
  id: string;
  name: string;
  description?: string;
  prompt: string;
}

export interface PromptTag {
  id: string;
  label: string;
}

export interface ReferenceImage {
  id: string;
  file: File;
  previewUrl: string;
  size: number;
}

export interface TemplateVideo {
  id: string;
  file: File;
  url: string;
  name: string;
  size: number;
}
