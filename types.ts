
export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}

export interface AnalysisResult {
    text: string;
    sources: GroundingChunk[];
}
