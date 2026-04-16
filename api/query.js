const { createQueryPlan } = require('./lib/planner');
const { synthesize } = require('./lib/editor');

/** Map researcher names to their module paths */
const RESEARCHER_MODULES = {
  product: './researchers/product',
  policy: './researchers/policy',
  loss_ratio: './researchers/loss-ratio',
  investment: './researchers/investment',
};

const ALL_RESEARCHER_NAMES = Object.keys(RESEARCHER_MODULES);

/**
 * Main query handler for POST /api/query
 * Orchestrates the planner -> researchers -> editor pipeline.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function handleQuery(req, res) {
  try {
    const { question } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({
        success: false,
        error: '질문(question)이 필요합니다.',
      });
    }

    // 1. Create query plan
    const plan = await createQueryPlan(question);

    // 2. If refused, return early
    if (plan.refuse === true) {
      return res.json({
        success: true,
        refused: true,
        reason: plan.refuse_reason,
        question,
      });
    }

    // 3. Run active researchers in parallel
    const activeResearchers = plan.researchers || [];
    const researcherPromises = activeResearchers.map(async (name) => {
      const modulePath = RESEARCHER_MODULES[name];
      if (!modulePath) {
        return { name, error: `알 수 없는 연구원: ${name}` };
      }

      try {
        const mod = require(modulePath);
        const subQuery = findSubQuery(plan.sub_queries, name);
        const result = await mod.run(subQuery);
        return { name, result };
      } catch (error) {
        console.error(`[query] ${name} 연구원 실패:`, error.message);
        return { name, error: error.message };
      }
    });

    const settled = await Promise.allSettled(researcherPromises);

    // 4. Collect results into structured format
    const researchers = {};
    for (const researcherName of ALL_RESEARCHER_NAMES) {
      researchers[researcherName] = { active: false, result: null };
    }

    const resultsForEditor = {};

    for (const outcome of settled) {
      if (outcome.status === 'fulfilled') {
        const { name, result, error } = outcome.value;
        if (error) {
          researchers[name] = {
            active: true,
            result: {
              status: 'error',
              summary: '에러 발생',
              details: error,
            },
          };
          resultsForEditor[name] = researchers[name].result;
        } else {
          researchers[name] = { active: true, result };
          resultsForEditor[name] = result;
        }
      } else {
        // Promise itself rejected (shouldn't happen with our try/catch, but safety net)
        console.error('[query] Promise rejected:', outcome.reason);
      }
    }

    // 5. Synthesize final answer
    const answer = await synthesize(question, plan, resultsForEditor);

    // 6. Return response
    return res.json({
      success: true,
      question,
      plan,
      researchers,
      answer,
    });
  } catch (error) {
    console.error('[query] 처리 중 에러:', error.message);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Find the sub-query assigned to a specific researcher from the plan.
 * sub_queries can be an array of objects with { researcher, query } or a map.
 */
function findSubQuery(subQueries, researcherName) {
  if (!subQueries) return '';

  // If it's an object/map keyed by researcher name
  if (!Array.isArray(subQueries) && typeof subQueries === 'object') {
    return subQueries[researcherName] || '';
  }

  // If it's an array of { researcher, query } objects
  if (Array.isArray(subQueries)) {
    const match = subQueries.find(
      (sq) => sq.researcher === researcherName || sq.name === researcherName
    );
    return match ? match.query || match.sub_query || '' : '';
  }

  return '';
}

module.exports = { handleQuery };
