/* ============================================
   SSE Streaming API Client — Hanwha BI
   ============================================ */

(function () {
  'use strict';

  /**
   * Stream POST /api/query-stream via SSE.
   * @param {string} question
   * @param {Object} callbacks — event handlers keyed by event name
   * @returns {Promise} resolves when stream ends
   */
  async function streamQuery(question, callbacks) {
    if (!question || !question.trim()) {
      throw new Error('질문을 입력해 주세요.');
    }

    var response;
    try {
      response = await fetch('/api/query-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim() }),
      });
    } catch (err) {
      throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해 주세요.');
    }

    if (!response.ok) {
      var status = response.status;
      if (status === 400) throw new Error('잘못된 요청입니다.');
      if (status >= 500) throw new Error('서버 오류가 발생했습니다.');
      throw new Error('요청 처리 중 오류 (HTTP ' + status + ')');
    }

    var reader = response.body.getReader();
    var decoder = new TextDecoder();
    var buffer = '';

    while (true) {
      var chunk = await reader.read();
      if (chunk.done) break;

      buffer += decoder.decode(chunk.value, { stream: true });

      // Parse SSE events from buffer
      var lines = buffer.split('\n');
      buffer = lines.pop() || ''; // keep incomplete line in buffer

      var currentEvent = '';
      var currentData = '';

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];

        if (line.startsWith('event: ')) {
          currentEvent = line.slice(7).trim();
        } else if (line.startsWith('data: ')) {
          currentData = line.slice(6);
        } else if (line === '' && currentEvent && currentData) {
          // Empty line = end of event
          try {
            var parsed = JSON.parse(currentData);
            var handler = callbacks[currentEvent];
            if (handler) handler(parsed);
          } catch (e) {
            console.warn('Failed to parse SSE data:', currentData);
          }
          currentEvent = '';
          currentData = '';
        }
      }
    }
  }

  window.BiAPI = {
    streamQuery: streamQuery,
  };
})();
