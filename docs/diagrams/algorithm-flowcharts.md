# Scheduling Algorithm Flowcharts

This document provides visual Mermaid flowcharts for every CPU scheduling algorithm implemented in `src/algorithms/`.

---

## 1. First Come First Serve (FCFS)

```mermaid
flowchart TD
    A["Start: Validate Processes"] --> B["Sort Processes by Arrival Time (Tie: Input Order)"]
    B --> C{"More Processes Left?"}
    C -- No --> D["Compute Metrics & Summary"] --> Z["End"]
    C -- Yes --> E{"currentTime < next.arrivalTime?"}
    E -- Yes --> F["Emit IDLE Block [currentTime, next.arrivalTime]"]
    F --> G["currentTime = next.arrivalTime"]
    E -- No --> G
    G --> H["Set firstStartTime = currentTime"]
    H --> I["Execute Entire Burst [currentTime, currentTime + burst]"]
    I --> J["Set completionTime & Advance currentTime"]
    J --> C
```

---

## 2. Shortest Job First (SJF & Preemptive SRTF)

```mermaid
flowchart TD
    A["Start: Validate Processes"] --> B{"completedCount < N?"}
    B -- No --> Z["Compute Metrics & End"]
    B -- Yes --> C["Filter Uncompleted Processes with arrival <= currentTime"]
    C --> D{"Any Available?"}
    D -- No --> E["Find nextArrival; Emit IDLE Block; currentTime = nextArrival"] --> B
    D -- Yes --> F{"Preemptive (SRTF)?"}
    F -- No --> G["Pick Min(burstTime); Run Full Burst; Mark Completed"] --> B
    F -- Yes --> H["Pick Min(remainingTime)"]
    H --> I["step = min(remainingTime, nextFutureArrival - currentTime)"]
    I --> J["Run for step; remainingTime -= step; currentTime += step"]
    J --> K{"remainingTime == 0?"}
    K -- Yes --> L["Set completionTime; completedCount++"] --> B
    K -- No --> B
```

---

## 3. Priority Scheduling (Non-Preemptive & Preemptive)

```mermaid
flowchart TD
    A["Start: Validate Processes"] --> B{"completedCount < N?"}
    B -- No --> Z["Compute Metrics & End"]
    B -- Yes --> C["Gather Arrived Uncompleted Processes"]
    C --> D{"Ready Pool Empty?"}
    D -- Yes --> E["Emit IDLE until Next Arrival; Advance currentTime"] --> B
    D -- No --> F["Select Lowest Priority Number (Tie: Arrival, Input Order)"]
    F --> G{"Preemptive Mode?"}
    G -- No --> H["Execute Full Burst; Mark Completed"] --> B
    G -- Yes --> I["Run Until Completion or Next Higher-Priority Arrival Check"]
    I --> J{"remainingTime == 0?"}
    J -- Yes --> K["Record completionTime; completedCount++"] --> B
    J -- No --> B
```

---

## 4. Round Robin (RR)

```mermaid
flowchart TD
    A["Start: Validate Processes & Time Quantum (q >= 1)"] --> B["Sort Arrival Order & Enqueue arrival <= 0"]
    B --> C{"completedCount < N?"}
    C -- No --> Z["Compute Metrics & End"]
    C -- Yes --> D{"readyQueue Empty?"}
    D -- Yes --> E["Emit IDLE until nextArrival; currentTime = nextArrival; Enqueue Arrivals"] --> C
    D -- No --> F["Pop Front Process P from readyQueue"]
    F --> G["execTime = min(q, P.remainingTime)"]
    G --> H["Run P for [currentTime, currentTime + execTime]; Advance currentTime"]
    H --> I["Enqueue All Newly Arrived Processes (arrival <= currentTime)"]
    I --> J{"P.remainingTime > 0?"}
    J -- Yes --> K["Push P to Back of readyQueue"] --> C
    J -- No --> L["Set P.completionTime; completedCount++"] --> C
```
