# Takafuji Campaign Trail: Balance and Distribution Report

**Methodology**: Headless Monte Carlo simulation executing the final compiled CYOA scripts against TCT's calibrated exponential issue-alignment model.

**Iteration**: 5 difficulties x 4 knowledge tiers x 200 natural runs each (8,000 natural runs) + 120 runs per cell across all targeted routes (22,400+ total playthroughs).

**Difficulty**: Very Easy (1.24), Easy (1.12), Medium (10), Hard (0.88), Very Hard (0.76).

**Knowledge:**
* **Random**: Uniformly random valid choices and precinct visits.
* **Casual**: Picks heuristic-best choice 55%, 2nd-best 30%, random 15%; visits random top-6 precinct.
* **Informed**: Picks heuristic-best choice 80%, 2nd-best 15%, random 5%; visits random top-3 precinct.
* **Omniscient**: Always picks heuristic-best choice and top unblocked precinct. (Note: On Route C, a human using `sortanswers` who also optimizes per-question issue-alignment swings beats the static heuristic by \~2-4%, making pure Route C winnable on Medium even with Ayame in the Runoff.)

## 1. Yuuki

### Win (PV) (%)

<table>
    <thead>
        <tr>
            <th>Difficulty</th>
            <th>Random</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>4 (7.3)</td>
            <td>29.5 (29.2)</td>
            <td>79.5 (39.9)</td>
            <td>100 (44.2)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>1.5 (7.5)</td>
            <td>20 (25.8)</td>
            <td>67 (37.9)</td>
            <td>100 (42.1)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>2 (7.1)</td>
            <td>12 (20.5)</td>
            <td>43.5 (34.3)</td>
            <td>100 (39.7)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>0.5 (6.3)</td>
            <td>2.5 (14.7)</td>
            <td>17 (29)</td>
            <td>15 (37.2)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0 (5.6)</td>
            <td>2 (12.3)</td>
            <td>7 (20.7)</td>
            <td>0 (34.3)</td>
        </tr>
    </tbody>
</table>

### Survival and Ayame (Random, Casual, Informed, Omniscient) (%)

<table>
    <thead>
        <tr>
            <th>Difficulty</th>
            <th>Primary</th>
            <th>Ayame 10+</th>
            <th>Ayame Stays</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>27.5 | 76.5 | 97 | 100</td>
            <td>1 | 6 | 1 | 0</td>
            <td>0.5 | 3.5 | 0.5 | 0</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>26.5 | 65.5 | 95 | 100</td>
            <td>1.5 | 6 | 4.5 | 0</td>
            <td>1 | 2 | 1.5 | 0</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>26.5 | 51 | 91 | 100</td>
            <td>2 | 8.5 | 6.5 | 0</td>
            <td>0.5 | 3.5 | 1.5 | 0</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>18 | 31.5 | 78 | 100</td>
            <td>3 | 4 | 12 | 0</td>
            <td>1 | 1.5 | 4.5 | 0</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>13.5 | 21.5 | 51.5 | 100</td>
            <td>3.5 | 1 | 17 | 14</td>
            <td>0.5 | 0 | 6 | 0</td>
        </tr>
    </tbody>
</table>

## 2. Yuuki by Route (Win (Primary Pass | PV)) (%)

### Route A: Security

<table>
    <thead>
        <tr>
            <th>Difficulty</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>95 (98.3 | 46)</td>
            <td>98.3 (100 | 49.9)</td>
            <td>100 (100 | 52.1)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>95 (100 | 44.5)</td>
            <td>100 (100 | 48)</td>
            <td>100 (100 | 49.9)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>85 (99.2 | 40.9)</td>
            <td>99.2 (100 | 45.6)</td>
            <td>100 (100 | 47.5)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>75.8 (96.7 | 38.4)</td>
            <td>98.3 (100 | 42.7)</td>
            <td>100 (100 | 44.8)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>28.3 (86.7 | 33.1)</td>
            <td>84.2 (100 | 39.5)</td>
            <td>100 (100 | 41.8)</td>
        </tr>
    </tbody>
</table>

### Route B: Moderate

<table>
    <thead>
        <tr>
            <th>Difficulty</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>55.8 (72.5 | 30.3)</td>
            <td>82.5 (89.2 | 40.7)</td>
            <td>100 (100 | 49.9)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>42.5 (68.3 | 27.8)</td>
            <td>76.7 (80.8 | 37.1)</td>
            <td>100 (100 | 47.8)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>28.3 (69.2 | 27.2)</td>
            <td>68.3 (80.8 | 34.8)</td>
            <td>100 (100 | 45.4)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>10 (57.5 | 22.5)</td>
            <td>65 (84.2 | 34.5)</td>
            <td>100 (100 | 42.7)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0.8 (34.2 | 14.8)</td>
            <td>26.7 (79.2 | 29.8)</td>
            <td>100 (100 | 39.7)</td>
        </tr>
    </tbody>
</table>

### Route C: Independent

<table>
    <thead>
        <tr>
            <th rowspan="2">Difficulty</th>
            <th colspan="3">No Ayame</th>
            <th colspan="3">With Ayame</th>
        </tr>
        <tr>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>13.3 (25.4)</td>
            <td>51.7 (35.9)</td>
            <td>100 (40.2)</td>
            <td>9.2 (23.8)</td>
            <td>24.2 (34.8)</td>
            <td>100 (38)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>5.8 (21.8)</td>
            <td>25.8 (33.7)</td>
            <td>100 (38.2)</td>
            <td>5.8 (19.1)</td>
            <td>6.7 (31.6)</td>
            <td>0* (36.1)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>0.8 (17.1)</td>
            <td>5 (30.2)</td>
            <td>0* (36)</td>
            <td>4.2 (16.8)</td>
            <td>6.7 (26.8)</td>
            <td>0* (33.8)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>0 (11.3)</td>
            <td>0.8 (25.3)</td>
            <td>0 (33.5)</td>
            <td>0 (11.6)</td>
            <td>0 (22)</td>
            <td>0 (31.5)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0 (7.8)</td>
            <td>0 (14.6)</td>
            <td>0 (30.7)</td>
            <td>0 (7.4)</td>
            <td>0 (13.4)</td>
            <td>0 (27.2)</td>
        </tr>
    </tbody>
</table>

### Route D: Black

<table>
    <thead>
        <tr>
            <th>Difficulty</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>43.3 (82.5 | 32)</td>
            <td>88.3 (98.3 | 41.6)</td>
            <td>100 (100 | 45.6)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>33.3 (79.2 | 29.7)</td>
            <td>80 (99.2 | 39.9)</td>
            <td>100 (100 | 43.5)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>13.3 (59.2 | 22.5)</td>
            <td>55.8 (95 | 36.3)</td>
            <td>100 (100 | 41.1)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>2.5 (51.7 | 20.3)</td>
            <td>16.7 (85 | 31.7)</td>
            <td>100 (100 | 38.5)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0.8 (27.5 | 14)</td>
            <td>0 (70 | 25.6)</td>
            <td>0 (100 | 35.6)</td>
        </tr>
    </tbody>
</table>

### Route E: Moheiji (Double-Cross)

<table>
    <thead>
        <tr>
            <th>Difficulty</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>10 (73.3 | 23.7)</td>
            <td>51.7 (92.5 | 35.7)</td>
            <td>100 (100 | 43.7)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>3.3 (65 | 20.1)</td>
            <td>30 (88.3 | 32.6)</td>
            <td>100 (100 | 41.6)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>0.8 (55 | 16.8)</td>
            <td>7.5 (79.2 | 28.3)</td>
            <td>93.3 (100 | 39.3)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>0 (48.3 | 15.7)</td>
            <td>0 (80 | 27.6)</td>
            <td>0 (100 | 36.7)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0 (37.5 | 13.3)</td>
            <td>0 (77.5 | 24.4)</td>
            <td>0 (100 | 33.9)</td>
        </tr>
    </tbody>
</table>

## 3. Satsuki

### Win (PV) (%)

<table>
    <thead>
        <tr>
            <th>Difficulty</th>
            <th>Random</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>17.5% (41.9%)</td>
            <td>98.5% (57.1%)</td>
            <td>100% (61.8%)</td>
            <td>100% (64.7%)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>14% (39.8%)</td>
            <td>95% (54.9%)</td>
            <td>100% (59.9%)</td>
            <td>100% (62.7%)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>8% (38.3%)</td>
            <td>89% (53.3%)</td>
            <td>99.5% (57.5%)</td>
            <td>100% (60.3%)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>1% (35.4%)</td>
            <td>74% (49.6%)</td>
            <td>97% (54.8%)</td>
            <td>100% (57.6%)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0% (32.7%)</td>
            <td>40% (45.7%)</td>
            <td>84.5% (51.6%)</td>
            <td>100% (54.3%)</td>
        </tr>
    </tbody>
</table>

### No/With Yuuki

<table>
    <thead>
        <tr>
            <th rowspan="2">Difficulty</th>
            <th colspan="3">No Yuuki</th>
            <th colspan="3">With Yuuki</th>
        </tr>
        <tr>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
            <th>Casual</th>
            <th>Informed</th>
            <th>Omniscient</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>Very Easy</td>
            <td>97.5 (57.3)</td>
            <td>100 (60.5)</td>
            <td>100 (62.6)</td>
            <td>100 (48.3)</td>
            <td>98.3 (49.6)</td>
            <td>100 (51.9)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>90.8 (55)</td>
            <td>100 (58.6)</td>
            <td>100 (60.5)</td>
            <td>97.5 (44.6)</td>
            <td>100 (48.3)</td>
            <td>100 (49.7)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>83.3 (53)</td>
            <td>99.2 (56.1)</td>
            <td>100 (58.1)</td>
            <td>97.5 (43.6)</td>
            <td>99.2 (45.5)</td>
            <td>100 (47.3)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>54.2 (49.9)</td>
            <td>91.7 (53.3)</td>
            <td>100 (55.3)</td>
            <td>84.2 (39.9)</td>
            <td>100 (43.1)</td>
            <td>100 (44.6)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>17.5 (46.8)</td>
            <td>47.5 (49.7)</td>
            <td>100 (52.2)</td>
            <td>57.5 (37)</td>
            <td>93.3 (39.7)</td>
            <td>100 (41.5)</td>
        </tr>
    </tbody>
</table>

## 4. Ending Distribution

### Yuuki

<table>
    <thead>
        <tr>
            <th>Ending</th>
            <th>Count</th>
            <th>Share</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>D1-3</td>
            <td>946 | 607 | 7</td>
            <td>39</td>
        </tr>
        <tr>
            <td>PA-D</td>
            <td>176 | 136 | 458 | 689</td>
            <td>36.5</td>
        </tr>
        <tr>
            <td>C1-3</td>
            <td>66 | 359 | 205</td>
            <td>15.8</td>
        </tr>
        <tr>
            <td>A1-3</td>
            <td>180 | 62 | 12</td>
            <td>6.4</td>
        </tr>
        <tr>
            <td>Z1-3</td>
            <td>3 | 16 | 22</td>
            <td>1</td>
        </tr>
        <tr>
            <td>B1-3</td>
            <td>14 | 22 | 1</td>
            <td>0.9</td>
        </tr>
        <tr>
            <td>E1-3</td>
            <td>0 | 1 | 18</td>
            <td>0.5</td>
        </tr>
    </tbody>
</table>

### Satsuki

<table>
    <thead>
        <tr>
            <th>Ending</th>
            <th>Count</th>
            <th>Share</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>S1</td>
            <td>2,048</td>
            <td>51.2</td>
        </tr>
        <tr>
            <td>SM</td>
            <td>1,148</td>
            <td>28.7</td>
        </tr>
        <tr>
            <td>S2</td>
            <td>733</td>
            <td>18.3</td>
        </tr>
        <tr>
            <td>S3</td>
            <td>55</td>
            <td>1.4</td>
        </tr>
        <tr>
            <td>SY</td>
            <td>8</td>
            <td>0.2</td>
        </tr>
        <tr>
            <td>SX</td>
            <td>8</td>
            <td>0.2</td>
        </tr>
    </tbody>
</table>