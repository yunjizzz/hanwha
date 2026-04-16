const { createQueryPlan } = require('./lib/planner');
const { synthesize } = require('./lib/editor');

const RESEARCHER_MODULES = {
  product: './researchers/product',
  policy: './researchers/policy',
  loss_ratio: './researchers/loss-ratio',
  investment: './researchers/investment',
  lazy: './researchers/lazy',
};

const REAL_RESEARCHERS = ['product', 'policy', 'loss_ratio', 'investment'];
const ALL_RESEARCHERS = [...REAL_RESEARCHERS, 'lazy'];

function sendEvent(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function findSubQuery(subQueries, name) {
  if (!subQueries) return '';
  if (!Array.isArray(subQueries) && typeof subQueries === 'object') {
    return subQueries[name] || '';
  }
  if (Array.isArray(subQueries)) {
    const match = subQueries.find(
      (sq) => sq.researcher === name || sq.name === name
    );
    return match ? match.query || match.sub_query || '' : '';
  }
  return '';
}

async function handleQueryStream(req, res) {
  const { question } = req.body;

  if (!question || typeof question !== 'string') {
    return res.status(400).json({ error: '질문(question)이 필요합니다.' });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  try {
    // Phase 1: Planning
    sendEvent(res, 'status', {
      phase: 'planning',
      message: '대빵이 질문을 읽어보는 중...',
      progress: 5,
    });

    const plan = await createQueryPlan(question);
    sendEvent(res, 'plan', plan);

    // Refusal
    if (plan.refuse) {
      ALL_RESEARCHERS.forEach((name) => {
        sendEvent(res, 'researcher_skip', { name });
      });
      sendEvent(res, 'refused', { reason: plan.refuse_reason });
      sendEvent(res, 'status', {
        phase: 'refused',
        message: '대빵: "이건 좀..."',
        progress: 100,
      });
      sendEvent(res, 'done', {});
      res.end();
      return;
    }

    // Phase 2: Routing — always include lazy researcher
    const planResearchers = plan.researchers || [];
    const activeResearchers = [...planResearchers];
    if (!activeResearchers.includes('lazy')) {
      activeResearchers.push('lazy');
    }

    sendEvent(res, 'status', {
      phase: 'routing',
      message: '대빵: "야 너네 일해라"',
      progress: 15,
    });

    // Mark active/skipped
    ALL_RESEARCHERS.forEach((name) => {
      if (activeResearchers.includes(name)) {
        sendEvent(res, 'researcher_start', { name });
      } else {
        sendEvent(res, 'researcher_skip', { name });
      }
    });

    // Phase 3: Run all in parallel
    sendEvent(res, 'status', {
      phase: 'researching',
      message: `직원 ${activeResearchers.length}명 투입됨... 일하는 척이라도 해라`,
      progress: 25,
    });

    const results = {};
    let completedCount = 0;

    // Run lazy researcher in parallel (no API call), real researchers sequentially (rate limit)
    const lazyPromise = activeResearchers.includes('lazy')
      ? (async () => {
          try {
            const mod = require(RESEARCHER_MODULES.lazy);
            const result = await mod.run(question);
            results.lazy = result;
            completedCount++;
            sendEvent(res, 'researcher_done', { name: 'lazy', result });
          } catch (err) {
            results.lazy = { status: 'error', summary: err.message };
            completedCount++;
            sendEvent(res, 'researcher_error', { name: 'lazy', error: err.message });
          }
        })()
      : Promise.resolve();

    const realActive = activeResearchers.filter((n) => n !== 'lazy');

    const realPromise = (async () => {
      for (const name of realActive) {
        const modulePath = RESEARCHER_MODULES[name];
        if (!modulePath) {
          sendEvent(res, 'researcher_error', { name, error: `누구세요? ${name}` });
          continue;
        }

        try {
          const mod = require(modulePath);
          const subQuery = findSubQuery(plan.sub_queries, name);
          const result = await mod.run(subQuery);
          results[name] = result;
          completedCount++;

          const progress =
            25 + Math.round((completedCount / activeResearchers.length) * 55);
          sendEvent(res, 'researcher_done', { name, result });
          sendEvent(res, 'status', {
            phase: 'researching',
            message: `${completedCount}/${activeResearchers.length}명 완료... ${
              completedCount < activeResearchers.length ? '나머지는 뭐하냐' : '드디어 다 했네'
            }`,
            progress,
          });
        } catch (err) {
          console.error(`[query-stream] ${name} error:`, err.message);
          results[name] = { status: 'error', summary: err.message };
          completedCount++;
          sendEvent(res, 'researcher_error', { name, error: err.message });
        }

        // Small delay between API calls to avoid rate limit
        if (realActive.indexOf(name) < realActive.length - 1) {
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
    })();

    await Promise.all([lazyPromise, realPromise]);

    // Phase 4: Editor synthesis
    sendEvent(res, 'status', {
      phase: 'synthesizing',
      message: '대빵이 결과를 짜집기하는 중...',
      progress: 85,
    });
    sendEvent(res, 'editor_start', {});

    // Don't pass lazy results to editor (it would confuse Gemini)
    const realResults = {};
    for (const name of REAL_RESEARCHERS) {
      if (results[name]) realResults[name] = results[name];
    }

    const answer = await synthesize(question, plan, realResults);
    sendEvent(res, 'editor_done', answer);

    sendEvent(res, 'status', {
      phase: 'complete',
      message: '대빵: "정리하면 이거다."',
      progress: 100,
    });
    sendEvent(res, 'done', {});
  } catch (err) {
    console.error('[query-stream] Fatal error:', err);
    sendEvent(res, 'error', { message: err.message });
  }

  res.end();
}

module.exports = { handleQueryStream };
