# Takafuji Campaign Trail: Balance and Distribution Report

**Methodology**: Headless Monte Carlo simulation executing the final compiled CYOA scripts against TCT's calibrated exponential issue-alignment model.

**Iteration**: 5 difficulties x 4 knowledge tiers x 200 natural runs each (8,000 natural runs) + 120 runs per cell across all targeted routes (22,400+ total playthroughs).

**Difficulty**: Very Easy (1.24), Easy (1.12), Medium (1.0), Hard (0.88), Very Hard (0.76).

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
            <td>3.5 (10.4)</td>
            <td>65 (33.6)</td>
            <td>92.5 (42.9)</td>
            <td>100 (45.4)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>1 (8.8)</td>
            <td>53 (33.5)</td>
            <td>92 (41.8)</td>
            <td>100 (43.9)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>2.5 (10.4)</td>
            <td>40 (32.3)</td>
            <td>83.5 (40.2)</td>
            <td>100 (42.2)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>1 (7.6)</td>
            <td>28 (28.6)</td>
            <td>66.5 (38.7)</td>
            <td>100 (40.5)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0.5 (7.3)</td>
            <td>16.5 (23.8)</td>
            <td>43 (36.6)</td>
            <td>99.5 (38.6)</td>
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
            <td>42.5 | 97.5 | 100 | 100</td>
            <td>0 | 0 | 0 | 0</td>
            <td>0 | 0 | 0 | 0</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>26.5 | 96 | 100 | 100</td>
            <td>1.5 | 0.5 | 0 | 0</td>
            <td>0.5 | 0 | 0 | 0</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>33.5 | 91 | 100 | 100</td>
            <td>1 | 0.5 | 0 | 0</td>
            <td>0.5 | 0 | 0 | 0</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>21 | 86 | 100 | 100</td>
            <td>0 | 1 | 0 | 0</td>
            <td>0 | 0.5 | 0 | 0</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>12.5 | 73.5 | 98.5 | 100</td>
            <td>0.5 | 1 | 0 | 0</td>
            <td>0.5 | 0.5 | 0 | 0</td>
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
            <td>88.3 (100 | 43.6)</td>
            <td>100 (100 | 50.9)</td>
            <td>100 (100 | 52.8)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>85.8 (100 | 40.9)</td>
            <td>96.7 (100 | 47.6)</td>
            <td>100 (100 | 51.2)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>81.7 (100 | 39.9)</td>
            <td>96.7 (100 | 46.2)</td>
            <td>100 (100 | 49.4)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>80.8 (99.2 | 37)</td>
            <td>98.3 (100 | 45)</td>
            <td>100 (100 | 47.5)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>69.2 (100 | 35)</td>
            <td>94.2 (100 | 42.2)</td>
            <td>100 (100 | 45.3)</td>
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
            <td>74.2 (97.5 | 35.8)</td>
            <td>95 (100 | 43.6)</td>
            <td>100 (100 | 46.2)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>64.2 (92.5 | 33.1)</td>
            <td>92.5 (100 | 40.8)</td>
            <td>100 (100 | 44.7)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>46.7 (93.3 | 29.2)</td>
            <td>89.2 (100 | 40.4)</td>
            <td>100 (100 | 43)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>43.3 (85 | 27.6)</td>
            <td>74.2 (99.2 | 37.7)</td>
            <td>100 (100 | 41.2)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>25.8 (67.5 | 25.1)</td>
            <td>50 (97.5 | 36.2)</td>
            <td>100 (100 | 39.2)</td>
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
            <td>47.5 (30.8)</td>
            <td>95.8 (41.1)</td>
            <td>100 (43.4)</td>
            <td>10.8 (26.1)</td>
            <td>74.2 (34.5)</td>
            <td>100 (38.4)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>24.2 (30.4)</td>
            <td>86.7 (38.1)</td>
            <td>100 (42.1)</td>
            <td>1.7 (25.7)</td>
            <td>35.8 (32.5)</td>
            <td>100 (36.8)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>11.7 (24.9)</td>
            <td>55.8 (36.4)</td>
            <td>100 (40.5)</td>
            <td>0 (22.9)</td>
            <td>0 (31.4)</td>
            <td>57.5 (35)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>0.8 (21)</td>
            <td>17.5 (35.3)</td>
            <td>98.3 (38.7)</td>
            <td>0 (19.6)</td>
            <td>0 (29.8)</td>
            <td>0 (33)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0 (17.4)</td>
            <td>0 (31.8)</td>
            <td>0 (36.9)</td>
            <td>0 (14.8)</td>
            <td>0 (27.2)</td>
            <td>0 (30.9)</td>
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
            <td>56.7 (96.7 | 35.6)</td>
            <td>90.8 (100 | 41.3)</td>
            <td>100 (100 | 45.3)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>54.2 (96.7 | 34.6)</td>
            <td>94.2 (100 | 41.3)</td>
            <td>100 (100 | 43.7)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>30.8 (90 | 30.2)</td>
            <td>78.3 (100 | 38.8)</td>
            <td>100 (100 | 42.1)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>21.7 (85.8 | 30.6)</td>
            <td>54.2 (99.2 | 36.3)</td>
            <td>100 (100 | 40.4)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>6.7 (68.3 | 24.5)</td>
            <td>34.2 (99.2 | 36.7)</td>
            <td>97.5 (100 | 38.4)</td>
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
            <td>8.3 (91.7 | 23)</td>
            <td>16.7 (100 | 33.5)</td>
            <td>82.5 (100 | 41.5)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>0.8 (95 | 21.3)</td>
            <td>9.2 (99.2 | 30.4)</td>
            <td>0 (100 | 40.1)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>0.8 (88.3 | 17.8)</td>
            <td>8.3 (100 | 31.9)</td>
            <td>0 (100 | 38.5)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>0 (86.7 | 16.9)</td>
            <td>0 (99.2 | 29.1)</td>
            <td>0 (100 | 37)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0 (72.5 | 16.6)</td>
            <td>0 (95.8 | 27.6)</td>
            <td>0 (100 | 35.1)</td>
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
            <td>16.5 (41.2)</td>
            <td>97 (55.5)</td>
            <td>100 (59.5)</td>
            <td>100 (63.4)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>13 (39.5)</td>
            <td>95 (52.8)</td>
            <td>100 (57.5)</td>
            <td>100 (61.4)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>6.5 (37.2)</td>
            <td>89.5 (51.4)</td>
            <td>99 (55.4)</td>
            <td>100 (59.3)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>2.5 (35.3)</td>
            <td>73.5 (48.2)</td>
            <td>96.5 (53.6)</td>
            <td>100 (56.9)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>0 (32.4)</td>
            <td>40.5 (46)</td>
            <td>82 (50.7)</td>
            <td>100 (54)</td>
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
            <td>95 (57.2)</td>
            <td>100 (61)</td>
            <td>100 (63.3)</td>
            <td>98.3 (51.2)</td>
            <td>100 (53.9)</td>
            <td>100 (56.1)</td>
        </tr>
        <tr>
            <td>Easy</td>
            <td>95 (56.4)</td>
            <td>99.2 (59)</td>
            <td>100 (61.5)</td>
            <td>95.8 (49.1)</td>
            <td>100 (52.9)</td>
            <td>100 (54)</td>
        </tr>
        <tr>
            <td>Medium</td>
            <td>85 (53.5)</td>
            <td>100 (57.1)</td>
            <td>100 (59.3)</td>
            <td>94.2 (48.6)</td>
            <td>100 (49.5)</td>
            <td>100 (52.1)</td>
        </tr>
        <tr>
            <td>Hard</td>
            <td>65 (51.3)</td>
            <td>93.3 (54.4)</td>
            <td>100 (56.9)</td>
            <td>81.7 (45.9)</td>
            <td>97.5 (48)</td>
            <td>100 (49)</td>
        </tr>
        <tr>
            <td>Very Hard</td>
            <td>37.5 (48.4)</td>
            <td>79.2 (51.7)</td>
            <td>100 (54.1)</td>
            <td>51.7 (43)</td>
            <td>95.8 (44)</td>
            <td>100 (46.9)</td>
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
            <td>1550 | 247 | 16</td>
            <td>45.3</td>
        </tr>
        <tr>
            <td>PA-D</td>
            <td>172 | 120 | 234 | 317</td>
            <td>21.1</td>
        </tr>
        <tr>
            <td>C1-3</td>
            <td>242 | 287 | 115</td>
            <td>16.1</td>
        </tr>
        <tr>
            <td>A1-3</td>
            <td>252 | 47 | 6</td>
            <td>7.6</td>
        </tr>
        <tr>
            <td>Z1-4</td>
            <td>1 | 18 | 26 | 172</td>
            <td>5.4</td>
        </tr>
        <tr>
            <td>B1-3</td>
            <td>132 | 22 | 3</td>
            <td>3.9</td>
        </tr>
        <tr>
            <td>E1-3</td>
            <td>0 | 4 | 17</td>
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
            <td>1,893</td>
            <td>47.3</td>
        </tr>
        <tr>
            <td>SM</td>
            <td>1,130</td>
            <td>28.3</td>
        </tr>
        <tr>
            <td>S2</td>
            <td>793</td>
            <td>19.8</td>
        </tr>
        <tr>
            <td>S3</td>
            <td>137</td>
            <td>3.4</td>
        </tr>
        <tr>
            <td>SY</td>
            <td>26</td>
            <td>0.7</td>
        </tr>
        <tr>
            <td>SX</td>
            <td>21</td>
            <td>0.5</td>
        </tr>
    </tbody>
</table>