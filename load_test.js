import http from "k6/http";
import { sleep } from "k6";

export let options = {
  scenarios: {
    // Stress Test: Gradually find max concurrent users
    stress_test: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "1m", target: 100 },   // warm-up
        { duration: "1m", target: 500 },   // ramp up
        { duration: "1m", target: 1000 },  // push higher
        { duration: "1m", target: 1500 },  // keep going
        { duration: "1m", target: 2000 },  // max test
        { duration: "2m", target: 0 },     // ramp down
      ],
      gracefulRampDown: "30s",
    },

    // Spike Test: Sudden surge and drop
    spike_test: {
      executor: "ramping-vus",
      startTime: "7m", // run after stress test finishes
      stages: [
        { duration: "30s", target: 100 },   // baseline
        { duration: "10s", target: 2000 },  // sudden spike
        { duration: "2m", target: 2000 },   // hold spike
        { duration: "1m", target: 100 },    // drop back
        { duration: "1m", target: 0 },      // finish
      ],
      gracefulRampDown: "30s",
    },
  },

  thresholds: {
    http_req_duration: ["p(95)<2000"], // 95% requests under 2s
    http_req_failed: ["rate<0.01"],    // <1% requests fail
  },
};

export default function () {
  http.get("Site name or IP");
  sleep(1);
}
