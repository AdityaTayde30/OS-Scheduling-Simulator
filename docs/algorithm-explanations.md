# CPU Scheduling Algorithm Explanations

## Fundamental Scheduling Metrics

For any process $P_i$ with Arrival Time $AT_i$, Burst Time $BT_i$, First CPU Start Time $FS_i$, and Completion Time $CT_i$:

- **Turnaround Time ($TAT_i$)**: $CT_i - AT_i$ (total time from submission to completion)
- **Waiting Time ($WT_i$)**: $TAT_i - BT_i$ (total time spent waiting in the Ready Queue)
- **Response Time ($RT_i$)**: $FS_i - AT_i$ (time from submission until the CPU first executes $P_i$)
- **CPU Utilization**: $\frac{T_{\text{total}} - T_{\text{idle}}}{T_{\text{total}}} \times 100\%$
- **Throughput**: $\frac{N}{T_{\text{total}}}$ processes per time unit

---

## 1. First Come First Serve (FCFS)

- **Type**: Non-Preemptive
- **Selection Criterion**: Earliest `arrivalTime` (FIFO queue; input order breaks ties).
- **Behavior**: Once a process obtains the CPU, it executes until its entire `burstTime` finishes.
- **Key Characteristic — Convoy Effect**: If a long CPU-bound job arrives first, shorter interactive jobs arriving right after must wait behind it, inflating average waiting time.
- **Starvation**: Impossible, since every process advances strictly in arrival order.

---

## 2. Shortest Job First (SJF) & Shortest Remaining Time First (SRTF)

### Non-Preemptive SJF
- **Type**: Non-Preemptive
- **Selection Criterion**: Minimum `burstTime` among all arrived processes (`arrivalTime <= currentTime`).
- **Optimality**: Provably minimizes average waiting time among all non-preemptive scheduling policies.

### Preemptive SJF (SRTF)
- **Type**: Preemptive
- **Selection Criterion**: Minimum `remainingTime` among arrived processes at any arrival or completion event.
- **Preemption Rule**: If a newly arrived process has strictly smaller `remainingTime` than the currently running process, the OS preempts the running process immediately.
- **Limitation**: Long processes can suffer **starvation** if short jobs continually arrive.

---

## 3. Priority Scheduling (Non-Preemptive & Preemptive)

- **Convention**: Lower integer priority number = higher scheduling importance (`1 > 2 > 3`).
- **Non-Preemptive Priority**: When the CPU becomes free, the ready process with the smallest priority number executes to completion.
- **Preemptive Priority**: If a process arrives with a strictly higher priority (lower priority integer) than the currently running process, the CPU immediately switches to the new arrival.
- **Starvation Mitigation**: In production operating systems, **aging** gradually increases the priority of waiting processes over time.

---

## 4. Round Robin (RR)

- **Type**: Preemptive (Time-Sliced)
- **Parameter**: Time Quantum $q \ge 1$.
- **Behavior**:
  1. Ready processes sit in a strict FIFO queue.
  2. The front process executes for at most $\min(q, \text{remainingTime})$ units.
  3. Newly arriving processes (with `arrivalTime <= currentTime` at the end of the slice) enter the ready queue **before** the preempted process is re-appended to the tail.
- **Quantum Trade-Off**:
  - Small $q$ improves interactive response time but increases context-switch overhead.
  - Large $q$ ($q \ge \max(\text{burstTime})$) causes Round Robin to behave identically to FCFS.
