async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function retry(fn, options = {}) {
  const {
    retries = 2,
    initialDelayMs = 300,
    factor = 2,
    shouldRetry = () => true,
  } = options;

  let attempt = 0;
  let lastError;

  while (attempt <= retries) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      if (attempt === retries || !shouldRetry(error, attempt)) {
        throw error;
      }
      const delay = initialDelayMs * factor ** attempt;
      await sleep(delay);
    }
    attempt += 1;
  }

  throw lastError;
}

module.exports = { retry };
