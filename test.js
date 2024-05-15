// chance is in percentages
function roll(chancePercentage, cost, coins, burn) {
  const tries = Math.floor(coins / cost);

  const result = {
    tries,
    coins: coins - tries * cost,
    bonus: 0,
    avgBonus: 0,
  };

  for (let i = 0; i < tries; i++) {
    if (Math.random() * 100 < chancePercentage) {
      result.bonus += 0.5;
    } else {
      if (burn) {
        result.bonus -= 0.5;
      }
    }
  }

  result.avgBonus = result.bonus / tries;

  return result;
}

function testRoll(coins) {
  const tries = [
    { chancePercentage: 55, cost: 25, burn: true },
    { chancePercentage: 65, cost: 40, burn: true },
    { chancePercentage: 75, cost: 60, burn: true },
    { chancePercentage: 85, cost: 80, burn: false },
    { chancePercentage: 95, cost: 100, burn: false },
  ];

  const results = [];

  for (const { chancePercentage, cost, burn } of tries) {
    const iterations = [];

    const benchmark = {
      iterations: 1000,
      results: {
        min: null,
        max: null,
        avg: null,
      },
    };

    for (let i = 0; i < benchmark.iterations; i++) {
      iterations.push(roll(chancePercentage, cost, coins, burn));
    }

    benchmark.results.min = iterations.reduce((min, current) => {
      return current.bonus < min.bonus ? current : min;
    });

    benchmark.results.max = iterations.reduce((max, current) => {
      return current.bonus > max.bonus ? current : max;
    });

    benchmark.results.avg =
      iterations.reduce((sum, current) => {
        return sum + current.bonus;
      }, 0) / iterations.length;

    results.push({
      try: { chancePercentage, cost, burn },
      benchmark: { ...benchmark },
    });

    iterations.length = 0;
  }

  return JSON.stringify(results, null, 2);
}

console.log(testRoll(20000));
