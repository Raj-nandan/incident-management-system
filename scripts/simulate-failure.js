#!/usr/bin/env node
/**
 * Failure Simulation Script
 * Simulates a cascading failure: RDBMS outage → Cache failure → MCP failure
 * Usage: node scripts/simulate-failure.js [BASE_URL]
 */

const BASE_URL = process.argv[2] ?? 'http://localhost:3000';

const scenarios = [
  {
    label: '🔴 RDBMS Primary Outage (P0)',
    component_id: 'RDBMS_PRIMARY_01',
    type: 'TIMEOUT',
    message: 'Primary database connection pool exhausted',
    severity: 'P0',
    count: 120,
  },
  {
    label: '🟡 Cache Cluster Failure (P2)',
    component_id: 'CACHE_CLUSTER_01',
    type: 'CONNECTION_ERROR',
    message: 'Redis cache cluster node unreachable',
    severity: 'P2',
    count: 80,
  },
  {
    label: '🔴 MCP Host Cascade Failure (P1)',
    component_id: 'MCP_HOST_02',
    type: 'DEPENDENCY_FAILURE',
    message: 'MCP host failing due to RDBMS unavailability upstream',
    severity: 'P1',
    count: 60,
  },
  {
    label: '🔵 API Gateway Latency (P3)',
    component_id: 'API_GATEWAY_01',
    type: 'LATENCY',
    message: 'p99 latency exceeded 2000ms threshold',
    severity: 'P3',
    count: 40,
  },
];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function sendSignal(payload) {
  try {
    const res = await fetch(`${BASE_URL}/signals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.status;
  } catch (e) {
    return `ERR: ${e.message}`;
  }
}

async function runScenario(scenario) {
  console.log(`\n${scenario.label}`);
  console.log(`  Firing ${scenario.count} signals for ${scenario.component_id}...`);
  
  const promises = [];
  for (let i = 0; i < scenario.count; i++) {
    promises.push(sendSignal({
      component_id: scenario.component_id,
      type: scenario.type,
      message: `${scenario.message} [signal #${i + 1}]`,
      severity: scenario.severity,
      timestamp: new Date().toISOString(),
    }));
    // Small delay to avoid overwhelming local server
    if (i % 20 === 0) await sleep(50);
  }

  const results = await Promise.all(promises);
  const success = results.filter((r) => r === 202).length;
  console.log(`  ✅ ${success}/${scenario.count} signals accepted`);
}

async function main() {
  console.log(`\n🚨 IMS Failure Simulation`);
  console.log(`   Target: ${BASE_URL}`);
  console.log(`   Simulating cascading failure across distributed stack...\n`);

  for (const scenario of scenarios) {
    await runScenario(scenario);
    await sleep(500); // Brief pause between scenarios
  }

  console.log('\n✅ Simulation complete. Check GET /incident to see created incidents.');
  console.log('   Wait ~10 seconds for debounce window to fire.\n');
}

main().catch(console.error);
