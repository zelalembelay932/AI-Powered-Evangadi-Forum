export const searchInDocumentService = async ({
  documentId,
  userId,
  query,
  k = DEFAULT_SEARCH_RESULTS,
}) => {
  await assertOwnedDocument(documentId, userId, { requireReady: true });
  const queryEmbedding = await generateQuestionEmbedding(query, {
    taskType: 'RETRIEVAL_QUERY',
  });
  const rows = await safeExecute(
    `SELECT
       c.chunk_id AS chunkId,
       c.chunk_index AS chunkIndex,
       c.content,
       v.embedding
     FROM document_chunks c
     JOIN document_chunk_vectors v ON v.chunk_id = c.chunk_id
     WHERE c.document_id = ? AND v.status = 'ready'`,
    [documentId],
  );

  const rankedChunks = [];
  for (const row of rows) {
    try {
      const embedding =
        typeof row.embedding === 'string'
          ? JSON.parse(row.embedding)
          : row.embedding;
      const score = calculateCosineSimilarity(
        queryEmbedding.embedding,
        embedding,
      );
      if (score >= RAG_SIMILARITY_THRESHOLD) {
        rankedChunks.push({ ...row, score });
      }
    } catch (error) {
      console.warn(`Skipping invalid vector for chunk ${row.chunkId}:`, error);
    }
  }

  rankedChunks.sort((a, b) => b.score - a.score);
  return {
    query,
    results: rankedChunks.slice(0, Math.min(Number(k) || 5, 20)).map(row => ({
      chunkId: row.chunkId,
      chunkIndex: row.chunkIndex,
      score: Number(row.score.toFixed(6)),
      excerpt: row.content,
    })),
  };
};