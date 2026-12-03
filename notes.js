window.WEEK_NOTES = [
{
id: "w1",
label: "Week 1",
title: "Intro & Foundations",
html: `
<div class="callout"><b>Focus:</b> what a time series is, type distinctions, real-world challenges, and the CMJ running example — plus notation practice.</div>

<h3>What is a time series?</h3>
<p>A time series is an ordered sequence of real-valued observations. Formally, observations $x(t)$ indexed by time $t$.</p>
<div class="formula-box">
<p><b>Notation:</b></p>
<ul>
<li>$x(t)$ = value of the series at time $t$</li>
<li>$t$ = time index (sample number, second, day, etc.)</li>
</ul>
<p><b>Example Q:</b> A sensor records acceleration every $0.01$ s for $2$ s. How many points are in $x(t)$?</p>
<p><b>A:</b> $100$ Hz for $2$ s $\\Rightarrow L=200$ observations.</p>
</div>
<p>Order is information: shuffling destroys meaning.</p>
<p>This module applies AI to sequential data for <b>classification</b> and <b>extrinsic regression</b> (plus preprocessing and evaluation), not only classical forecasting.</p>

<h3>Data shape in aeon</h3>
<p>A collection of series is typically stored with shape $(N,C,L)$.</p>
<div class="formula-box">
<p>$$(N,\\,C,\\,L)$$</p>
<ul>
<li>$N$ = number of cases / series</li>
<li>$C$ = number of channels (univariate $\\Rightarrow C=1$)</li>
<li>$L$ = number of timepoints</li>
</ul>
<p><b>Example Q:</b> 250 CMJ trials, 3 accelerometer axes, 500 timepoints. Shape?</p>
<p><b>A:</b> $(250,3,500)$.</p>
</div>

<h3>Fundamental types</h3>
<table>
<tr><th>Type</th><th>Definition</th><th>Why it matters</th></tr>
<tr><td>Univariate</td><td>one value per time step</td><td>simplest case; many baselines assume this</td></tr>
<tr><td>Multivariate</td><td>vector of channels at each time</td><td>channel scales, mixing, aggregation decisions</td></tr>
<tr><td>Regular</td><td>constant sampling interval</td><td>assumed by most standard models</td></tr>
<tr><td>Irregular</td><td>uneven timestamps</td><td>often needs resampling / specialised methods</td></tr>
<tr><td>Variable length</td><td>different #timepoints per sample</td><td>pad / resample before many models</td></tr>
</table>

<h3>Application examples from lectures</h3>
<ul>
<li><b>Finance:</b> daily prices / volatility analysis.</li>
<li><b>Health:</b> ECG heartbeat classification (normal vs arrhythmia); each beat can be its own short series.</li>
<li><b>IoT sensors:</b> anomaly detection; remaining useful life (extrinsic regression).</li>
<li><b>Other:</b> spectroscopy classification, HAR / exercise form, pose-based activity classification.</li>
</ul>

<h3>Three recurring challenges</h3>
<ol>
<li><b>Missing data</b> — gaps from sensor/network failure. Models often cannot handle NaNs. Fixes: forward/backward fill, interpolation.</li>
<li><b>Noise</b> — high-frequency fluctuations hide the signal. Models may learn noise. Fixes: smoothing, filtering, convolution.</li>
<li><b>Non-stationarity</b> — mean/variance change over time. Classical models assume stationarity. Fixes: identification + differencing / normalisation / decomposition.</li>
</ol>

<h3>CMJ case study</h3>
<p>Counter Movement Jump measured with a wearable IMU (3-axis accelerometer, e.g. 1024 Hz). Vertical acceleration is usually most informative.</p>
<ul>
<li>Phases: counter-movement → push-off → flight → landing.</li>
<li>Labels: NORMAL vs invalid forms (e.g. BEND mid-air, STUMBLE on landing).</li>
<li>Practical issues: silent/noisy edges (trim), variable length (resample/pad).</li>
<li>Recurs through distance methods, features, ROCKET/CNN, and leakage-aware evaluation.</li>
</ul>

<h3>Exam cues</h3>
<ul>
<li>“Why hard?” → order dependence + noise + variable length + non-stationarity.</li>
<li>aeon is the main library for TSC/TSER methods here.</li>
</ul>`
},
{
id: "w2",
label: "Week 2",
title: "Visualisation & Stationarity",
html: `
<div class="callout"><b>Focus:</b> diagnose structure with plots, decomposition, ACF/PACF; confirm with ADF; know why stationarity matters for AI models.</div>

<h3>Visual toolkit</h3>
<ul>
<li><b>Line plot:</b> trend, seasonality, shocks over time.</li>
<li><b>Histogram:</b> distribution shape, multimodality, heavy tails.</li>
<li><b>Box plots by period</b> (e.g. month): seasonal level and spread.</li>
</ul>
<p>Airlines running example: monthly international passengers, Jan 1949–Dec 1960 ($N=144$), from $112$k to $432$k, with yearly seasonality and amplitude that grows with level.</p>

<h3>Decomposition</h3>
<p>Additive model:</p>
$$Y_t = T_t + S_t + R_t$$
<div class="formula-box">
<ul>
<li>$Y_t$ = observed value at time $t$</li>
<li>$T_t$ = trend (long-run level/direction)</li>
<li>$S_t$ = seasonal component</li>
<li>$R_t$ = residual / remainder</li>
</ul>
<p><b>Example Q:</b> July 1957 passengers $=465$k. What does additive decomposition claim?</p>
<p><b>A:</b> $465$k = trend (air travel growing) + season (July peak) + residual (that month’s surprise).</p>
</div>
<p>Multiplicative model:</p>
$$Y_t = T_t \\times S_t \\times R_t \\quad \\Longleftrightarrow \\quad \\log Y_t = \\log T_t + \\log S_t + \\log R_t$$
<div class="formula-box">
<ul>
<li>Use multiplicative when seasonal swings grow with the level (Airlines-like).</li>
<li>Logs convert multiplicative structure into an additive problem.</li>
</ul>
<p><b>Example Q:</b> Summer peaks get larger every year as totals rise. Additive or multiplicative?</p>
<p><b>A:</b> Multiplicative.</p>
</div>
<p>Want residuals roughly stationary / structure-free (ideally white noise: zero mean, constant variance, no autocorrelation).</p>

<h3>ACF and PACF</h3>
<p>ACF at lag $k$ is the correlation between the series and its lag-$k$ version:</p>
$$\\mathrm{ACF}(k)=\\mathrm{corr}(Y_t,Y_{t-k})$$
<p>Sample (biased) form used by statsmodels/aeon-style estimators:</p>
$$\\widehat{\\rho}_k = \\dfrac{\\sum_{t=k+1}^{N}(Y_t-\\bar Y)(Y_{t-k}-\\bar Y)}{\\sum_{t=1}^{N}(Y_t-\\bar Y)^2}$$
<div class="formula-box">
<ul>
<li>$k$ = lag</li>
<li>$Y_t$ = value now; $Y_{t-k}$ = value $k$ steps earlier</li>
<li>$\\bar Y$ = sample mean over all $N$ points</li>
<li>$\\widehat{\\rho}_k$ = estimated autocorrelation at lag $k$</li>
<li>$N$ = series length</li>
</ul>
<p><b>Example Q:</b> Airlines ACF decays slowly and spikes at $12,24,36$. Interpretation?</p>
<p><b>A:</b> Slow decay ⇒ trend/non-stationarity; spikes at multiples of 12 ⇒ yearly seasonality.</p>
</div>
<table>
<tr><th></th><th>ACF</th><th>PACF</th></tr>
<tr><td>Measures</td><td>total correlation (direct + indirect)</td><td>direct correlation after removing shorter lags</td></tr>
<tr><td>Trend look</td><td>slow decay</td><td>strong early lags</td></tr>
<tr><td>Season look</td><td>spikes at $12,24,36,\\dots$</td><td>may show seasonal lag too</td></tr>
<tr><td>White noise</td><td>lags after $0$ inside confidence bands</td><td>same idea</td></tr>
<tr><td>Model hint</td><td>MA order often from ACF cutoff</td><td>AR order often from PACF cutoff</td></tr>
</table>
<div class="formula-box">
<p><b>Example Q:</b> PACF significant at lags 1 and 2, then inside bands. Sensible AR start?</p>
<p><b>A:</b> AR(2).</p>
</div>

<h3>Stationarity and ADF</h3>
<p>Stationary ≈ mean, variance, and autocorr structure do not change systematically over time.</p>
$$H_0:\\ \\text{series has a unit root (non-stationary)}$$
<div class="formula-box">
<ul>
<li>If $p \\le \\alpha$ (usually $0.05$): reject $H_0$ → evidence of stationarity</li>
<li>If $p &gt; \\alpha$: fail to reject $H_0$</li>
<li>ADF does <b>not</b> prove constant variance or no seasonality — pair with plots/ACF</li>
</ul>
<p><b>Example Q:</b> ADF $p=0.08$ raw; after first differencing $p=0.01$. Interpret and why it matters for Ridge.</p>
<p><b>A:</b> Raw: fail to reject unit-root null at $5\\%$. Differenced: reject null → evidence of stationarity in mean/trend. For constant-coefficient models (e.g. Ridge), non-stationarity means relationships drift over time; differencing stabilises the series so one coefficient set is more meaningful and reduces spurious trend-driven correlations.</p>
</div>

<h3>Why this matters for AI models</h3>
<ul>
<li><b>Forecasting:</b> non-stationarity causes train/test distribution drift.</li>
<li><b>Classification:</b> drifting levels/scales can make models latch onto recording conditions instead of class shape.</li>
<li>Common responses: normalisation, differencing, using decomposition residuals.</li>
</ul>
`
},
{
id: "w3",
label: "Week 3",
title: "Preprocessing & Convolution",
html: `
<div class="callout"><b>Focus:</b> make data model-ready (scale, smooth, difference, resample) and understand convolution as the shared operator behind smoothing / edges / CNN / ROCKET.</div>

<h3>Task distinctions</h3>
<ul>
<li><b>TSC:</b> series $\\rightarrow$ class label.</li>
<li><b>TSER:</b> series $\\rightarrow$ continuous extrinsic target $y\\in\\mathbb{R}$ (not future values of the same series).</li>
<li><b>Forecasting:</b> $x_{t-k},\\dots,x_t \\rightarrow x_{t+1},\\dots$</li>
</ul>

<h3>Why preprocess?</h3>
<ul>
<li>Different scales mislead distance / gradient models (high-range channels dominate).</li>
<li>Non-stationarity breaks models that assume stable statistics.</li>
<li>Exception: do not scale if absolute magnitude is itself the discriminative signal.</li>
</ul>

<h3>Min-Max scaling</h3>
$$X_{\\mathrm{norm}}=\\frac{X-X_{\\min}}{X_{\\max}-X_{\\min}}$$
<div class="formula-box">
<ul>
<li>$X$ = original value</li>
<li>$X_{\\min}, X_{\\max}$ = min/max (fit on train only)</li>
<li>$X_{\\mathrm{norm}}$ = scaled value (typically into $[0,1]$ on the train range)</li>
</ul>
<p><b>Example Q:</b> Train min $=10$, max $=50$. Scale $x=30$.</p>
<p><b>A:</b> $(30-10)/(50-10)=0.5$. Sensitive to outliers: one extreme max can squash everything.</p>
</div>

<h3>Z-score standardisation</h3>
$$X_{\\mathrm{std}}=\\frac{X-\\mu}{\\sigma}$$
<div class="formula-box">
<ul>
<li>$\\mu$ = train mean; $\\sigma$ = train standard deviation</li>
<li>$X_{\\mathrm{std}}$ = SDs above/below the mean</li>
</ul>
<p><b>Example Q:</b> $\\mu=100$, $\\sigma=20$, $x=140$. $X_{\\mathrm{std}}$?</p>
<p><b>A:</b> $(140-100)/20=2$. Usually safer than min-max with spikes; robust scaling (median + IQR) is better still under extreme outliers.</p>
</div>
<p>Always fit scaler on train only, then apply to test (leakage otherwise).</p>

<h3>Smoothing</h3>
<p>Trailing moving average of window $k$: larger $k$ → smoother but more lag / less responsive.</p>
<ul>
<li>Centered MA reduces lag but uses future values → usually unsuitable for real-time forecasting.</li>
<li>Centered MA can be OK for offline classification if the full series is known.</li>
</ul>

<h3>Differencing</h3>
$$\\Delta x_t = x_t - x_{t-1}$$
<div class="formula-box">
<ul>
<li>$x_t$ = level at $t$; $x_{t-1}$ = previous value</li>
<li>$\\Delta x_t$ = change from $t-1$ to $t$</li>
</ul>
<p><b>Example Q:</b> $x_{t-1}=400$, $x_t=420$. First difference? Does it guarantee stationarity?</p>
<p><b>A:</b> $\\Delta x_t=20$. It often removes linear trend but does <b>not guarantee</b> stationarity — re-check plot/ACF/ADF.</p>
</div>
<p>Seasonal difference:</p>
$$\\Delta_s x_t = x_t - x_{t-s}$$
<div class="formula-box">
<ul>
<li>$s$ = seasonal period (Airlines monthly: $s=12$)</li>
</ul>
<p><b>Example Q:</b> After one ordinary difference, ACF still spikes at 12 and 24. Next?</p>
<p><b>A:</b> Seasonal difference at lag $12$, then re-check. Avoid over-differencing ($d\\le 2$, $D\\le 1$ usually).</p>
</div>

<h3>Resampling</h3>
<ul>
<li><b>Downsample:</b> aggregate to lower frequency (sum for counts, mean for rates).</li>
<li><b>Upsample:</b> increase frequency via interpolation. New points are estimates, not new observations.</li>
<li>Often used to align sensors logged at different rates.</li>
</ul>

<h3>Convolution</h3>
<p>A kernel $K$ slides over the series; at each position compute a multiply-add (libraries usually do cross-correlation and call it convolution). High activation where the local window matches the kernel.</p>
<p>For $K=[1,0,-1]$ over $[x_{t-1},x_t,x_{t+1}]$:</p>
$$a_t = x_{t-1} - x_{t+1}$$
<div class="formula-box">
<ul>
<li>$K$ = kernel / filter weights</li>
<li>$a_t$ = activation at time $t$</li>
<li>Large $|a_t|$ ⇒ strong local slope/step; $a_t\\approx 0$ ⇒ plateau</li>
</ul>
<p><b>Example Q:</b> Window $[2,2,8]$ with $K=[1,0,-1]$. Output and meaning?</p>
<p><b>A:</b> $a=2-8=-6$. Large magnitude ⇒ edge/step (slope detector). Same operator later: learned in CNNs; randomly sampled in ROCKET.</p>
</div>
<ul>
<li>Smoothing kernel (weights sum to 1) ≈ moving average.</li>
<li>Edge kernels highlight sudden changes; pattern kernels match peaks/valleys.</li>
</ul>
`
},
{
id: "w4",
label: "Week 4",
title: "Distances: ED vs DTW",
html: `
<div class="callout"><b>Focus:</b> lock-step ED vs elastic DTW — alignment, complexity, metric properties, noise/scale, practical workflow.</div>

<h3>Why similarity matters</h3>
<p>Similarity underpins $k$-NN classification, clustering, and anomaly detection. Distance methods also remain important baselines before ROCKET/CNN.</p>

<h3>Euclidean Distance (ED)</h3>
$$\\mathrm{ED}(x,y)=\\sqrt{\\sum_{i=1}^{L}(x_i-y_i)^2}$$
<div class="formula-box">
<ul>
<li>$x,y$ = two equal-length series</li>
<li>$L$ = length</li>
<li>$x_i,y_i$ = values at the same index $i$ (lock-step)</li>
</ul>
<p><b>Example Q:</b> $x=[0,2,0]$, $y=[0,0,2]$. Compute ED.</p>
<p><b>A:</b> $\\sqrt{0+4+4}=\\sqrt{8}=2\\sqrt{2}$.</p>
</div>
<ul>
<li>Requires equal length and temporal alignment.</li>
<li>Complexity $\\mathcal{O}(L)$.</li>
<li>Is a metric: non-negativity, identity, symmetry, triangle inequality.</li>
<li><b>Brittle:</b> small phase shifts create large distance even when shape matches.</li>
</ul>

<h3>Dynamic Time Warping (DTW)</h3>
$$M_{i,j}=\\lambda(x_i,y_j)+\\min\\{M_{i-1,j-1},\\,M_{i-1,j},\\,M_{i,j-1}\\}$$
$$\\mathrm{DTW}(x,y)=M_{\\ell_x,\\ell_y}$$
<div class="formula-box">
<ul>
<li>$\\lambda(x_i,y_j)$ = local cost, e.g. $|x_i-y_j|$ or $(x_i-y_j)^2$</li>
<li>$M_{i,j}$ = cheapest cost to align prefix $i$ of $x$ with prefix $j$ of $y$</li>
<li>allowed moves: diagonal / vertical / horizontal (time only advances)</li>
<li>$\\ell_x,\\ell_y$ = lengths of $x$ and $y$</li>
</ul>
<p><b>Example Q:</b> Same heartbeat peak at $t=50$ vs $t=55$. Why can 1NN-DTW succeed when 1NN-ED fails?</p>
<p><b>A:</b> DTW can match those peaks via an off-diagonal warping path; ED forces $i\\leftrightarrow i$ and accumulates shift penalties across many indices.</p>
</div>
<ul>
<li>Complexity $\\mathcal{O}(L^2)$; with warping window $w$: $\\mathcal{O}(Lw)$.</li>
<li>Not a true metric (identity / triangle inequality can fail).</li>
<li>Windowing (Sakoe–Chiba) stops pathological matches and speeds computation.</li>
<li>For equal length and the same local cost/scale, typically $\\mathrm{DTW}\\le \\mathrm{ED}$.</li>
</ul>
<div class="formula-box">
<p><b>Example Q:</b> One query vs $N=10{,}000$ series, $L=1{,}000$, unconstrained DTW. Rough complexity?</p>
<p><b>A:</b> $\\mathcal{O}(N L^2)$ — why 1NN-DTW becomes slow as archives grow.</p>
</div>

<h3>Noise, scale, multivariate</h3>
<ul>
<li>Noise inflates both distances; DTW can be especially sensitive to amplitude noise / phantom peaks → smooth first when needed.</li>
<li>Scale when channels have different units/ranges, or when inter-subject amplitude is not informative.</li>
<li>Multivariate: independent (sum of per-channel distances) or dependent (vector distance per time, then accumulate).</li>
</ul>

<h3>Practical workflow</h3>
<ol>
<li>Preprocess / smooth.</li>
<li>Try ED as a fast baseline.</li>
<li>Use DTW when shift/warp is visible or ED fails (add a warping window for speed).</li>
</ol>
`
},
{
id: "w5",
label: "Week 5",
title: "Classification Baselines",
html: `
<div class="callout"><b>Focus:</b> distance-based 1NN vs feature-based TSC; complexity; multivariate aggregation; strong cheap baselines.</div>

<h3>Two paradigms</h3>
<table>
<tr><th></th><th>Distance-based (lazy)</th><th>Feature-based (eager)</th></tr>
<tr><td>Idea</td><td>store train series; NN vote with a distance</td><td>transform series → features; train tabular model</td></tr>
<tr><td>Examples</td><td>1NN-ED, 1NN-DTW</td><td>raw / stats + RF / Ridge / ExtraTrees</td></tr>
<tr><td>Train cost</td><td>almost none</td><td>depends on model</td></tr>
<tr><td>Test cost</td><td>grows with $N$ and $L$</td><td>usually much cheaper at scale</td></tr>
<tr><td>Strength</td><td>shape matching (esp. DTW)</td><td>speed; feature importances</td></tr>
</table>

<h3>1NN-DTW complexity (exam favourite)</h3>
$$\\text{1NN-DTW} \\approx \\mathcal{O}(N L^2)$$
$$\\text{with window } w:\\ \\mathcal{O}(N L w)$$
<div class="formula-box">
<ul>
<li>$N$ = #training series compared at test time</li>
<li>$L$ = series length</li>
<li>$w$ = warping window width</li>
</ul>
<p><b>Example Q:</b> How do $N$ and $L$ affect 1NN-DTW vs feature-based RF at inference?</p>
<p><b>A:</b> 1NN-DTW cost grows directly with $N$ (more comparisons) and strongly with $L$ (quadratic DTW). RF computes a fixed feature vector then traverses trees; it does not compare to every training series, so it scales much more gently in $N$ and is typically far cheaper for large archives.</p>
</div>
<ul>
<li>1NN-DTW is a strong historical baseline / “must beat” sanity check.</li>
<li>Pros: little training, few parameters. Cons: slow prediction, stores all data, sensitive to noise/alignment.</li>
</ul>

<h3>Feature routes</h3>
$$x\\in\\mathbb{R}^{L} \\;\\mapsto\\; f(x)\\in\\mathbb{R}^{M}$$
<div class="formula-box">
<ul>
<li>$f(x)$ = feature vector; $M$ = feature dimension</li>
</ul>
<p><b>Example Q:</b> Only mean and median as features. Separate a flat zero line from a high-frequency sine around zero?</p>
<p><b>A:</b> No — both can have mean/median near 0. Need variability/frequency features (std, zero-crossings, spectrum, etc.).</p>
</div>
<ul>
<li><b>Raw-as-tabular:</b> each timepoint is a feature. Surprisingly competitive and very fast on many UCR/UEA sets.</li>
<li><b>Simple stats:</b> mean, median, std, min/max, slope, skew, kurtosis, peaks, zero-crossing rate.</li>
<li>Global stats lose timing → interval stats or transforms (Fourier/ACF; windowed versions add localisation).</li>
<li>Tooling: tsfresh, Catch22/Catch24, QUANT (interval-based on raw/diffs/Fourier).</li>
</ul>

<h3>Multivariate aggregation</h3>
<p>Often reduce $C$ channels first: mean/median/percentiles, $L_1$/$L_2$ magnitude, max-norm, PCA1. Helps when orientation varies; hurts if channel identity/direction matters. Alternative: extract features per channel and concatenate.</p>

<h3>CMJ lesson</h3>
<p>Cropping + resampling makes class shapes much clearer than raw uncropped traces. Preprocessing quality can matter as much as classifier choice.</p>

<h3>Baselines to always report</h3>
<ul>
<li>Dummy / majority class</li>
<li>raw values + strong tabular model</li>
<li>1NN-ED / 1NN-DTW</li>
</ul>
`
},
{
id: "w6",
label: "Week 6",
title: "CNN & ROCKET",
html: `
<div class="callout"><b>Focus:</b> shared convolution operator; dilation / receptive field; CNN vs ROCKET recipe; PPV vs max; compute trade-offs.</div>

<h3>Shared vocabulary</h3>
<ul>
<li>Kernel/filter slides on time → activation map.</li>
<li>High activation ≈ local window matches kernel shape.</li>
<li>For multivariate input, a filter can mix channels.</li>
<li>Pooling summarises a map (GAP / max / PPV).</li>
</ul>

<h3>Dilation and receptive field</h3>
$$R = 1 + (k-1)d$$
<div class="formula-box">
<ul>
<li>$k$ = kernel length (#weights / taps)</li>
<li>$d$ = dilation (spacing between taps)</li>
<li>$R$ = receptive field = how many input samples one activation sees</li>
</ul>
<p><b>Example Q:</b> $k=9$, $d=8$. What span can it cover, and why does that help ECG?</p>
<p><b>A:</b> $R=1+(9-1)\\cdot 8=65$ samples. Same 9 weights see a much wider context, so a small kernel can match motifs that are stretched/compressed in time (heart-rate warping) without adding parameters.</p>
</div>

<h3>1D-CNN (FCN-style)</h3>
<ul>
<li>Learns filters with backprop: Conv1D → BatchNorm → ReLU stacks, then Global Average Pooling, then dense + softmax.</li>
<li>GAP summarises each map over time → roughly shift-invariant “pattern present” features.</li>
<li><b>Pros:</b> task-specific features, hierarchy, end-to-end flexibility.</li>
<li><b>Cons:</b> slow training, many hyperparameters, seed variance, needs more data/GPU.</li>
<li>Inference after training is fast; compute scales with series length while parameter count need not.</li>
</ul>

<h3>ROCKET</h3>
<ul>
<li>Default $10{,}000$ random kernels (random length $\\{7,9,11\\}$, weights, bias, dilation, padding, channel subset).</li>
<li>Each series typically z-normalised first.</li>
<li>From each activation map keep <b>max</b> and <b>PPV</b>, then StandardScaler + RidgeClassifierCV.</li>
<li>Kernels are <b>not trained</b>; only the linear head is → fast CPU training.</li>
<li>Family: MiniRocket, MultiRocket, Hydra / MR-Hydra.</li>
</ul>

<h3>PPV</h3>
$$\\mathrm{PPV}=\\frac{1}{m}\\sum_{i=1}^{m}\\mathbf{1}[a_i&gt;0]$$
<div class="formula-box">
<ul>
<li>$a_i$ = activation at position $i$ (kernel output + bias)</li>
<li>$m$ = #activation positions</li>
<li>$\\mathbf{1}[\\cdot]$ = indicator (1 if true, else 0)</li>
<li>PPV = fraction of time the pattern exceeds the threshold</li>
</ul>
<p><b>Example Q:</b> 28 of 68 activations positive. PPV? Why often more useful than max for time series?</p>
<p><b>A:</b> $28/68\\approx 0.41$. Max asks “did it appear strongly once?”; PPV asks “how prevalent was it?”. Better for repeated motifs and more robust to one noisy spike (important in ECG-like signals).</p>
</div>

<h3>Default feature count</h3>
$$F=2\\times n_{\\mathrm{kernels}}$$
<div class="formula-box">
<ul>
<li>$n_{\\mathrm{kernels}}$ = #random kernels (default $10{,}000$)</li>
<li>$2$ = max + PPV per kernel</li>
<li>$F$ = feature dimension (default $20{,}000$)</li>
</ul>
<p><b>Example Q:</b> Strict deadline + limited cloud compute, $N=100{,}000$ multivariate samples. CNN or ROCKET?</p>
<p><b>A:</b> Prefer ROCKET/MiniRocket: no deep backprop, fast CPU training, strong default accuracy, few knobs. Caveat: memory for $N\\times 20{,}000$ features — MiniRocket/batching helps. CNN better with GPU + tuning time + need for learned transferable representations.</p>
</div>

<h3>Choosing under constraints</h3>
<table>
<tr><th>Situation</th><th>Usually prefer</th></tr>
<tr><td>Deadline + limited compute, large $N$</td><td>ROCKET / MiniRocket family</td></tr>
<tr><td>Lots of data + GPU + tuning time</td><td>CNN / deeper ensembles</td></tr>
<tr><td>Need transferable learned representation</td><td>CNN</td></tr>
<tr><td>Need strong default with few knobs</td><td>ROCKET family</td></tr>
</table>
<p>Both GAP and max/PPV discard precise location after summarising.</p>
`
},
{
id: "w7",
label: "Week 7",
title: "Evaluation: Leakage & Splits",
html: `
<div class="callout"><b>Focus:</b> independence assumptions, leakage types, correct splitters, walk-forward, pipeline discipline.</div>

<h3>Leakage taxonomy</h3>
<ul>
<li><b>No clean separation:</b> normalisation / feature selection / tuning / duplicates touch test.</li>
<li><b>Illegitimate features:</b> future information or label proxies unavailable at prediction time.</li>
<li><b>Wrong target distribution:</b> test data do not match the claim you make.</li>
<li>Time-series specific:
  <ul>
    <li><b>Entity leakage</b> — same person/robot/machine on both sides</li>
    <li><b>Overlap leakage</b> — overlapping windows create near-duplicates across split</li>
    <li><b>Temporal leakage</b> — using future to predict past</li>
  </ul>
</li>
</ul>

<h3>Split by unit of independence</h3>
<table>
<tr><th>Structure</th><th>Splitter</th><th>What it estimates</th></tr>
<tr><td>Independent series</td><td>stratified holdout / CV</td><td>new series from same process</td></tr>
<tr><td>Many series per subject/robot</td><td>GroupKFold / LOSO / StratifiedGroupKFold</td><td>unseen subject/machine</td></tr>
<tr><td>One long stream / ordered windows</td><td>TimeSeriesSplit / walk-forward (+ gap)</td><td>future time blocks</td></tr>
<tr><td>UCR/UEA benchmarks</td><td>official split + stratified resamples</td><td>comparable published results</td></tr>
</table>

<h3>Smart-factory scenario (exam Q2)</h3>
<div class="formula-box">
<p><b>Example Q:</b> 10 robots, 3 months, 1 s windows with $50\\%$ overlap, shuffle + $80/20$, CNN accuracy $99.8\\%$. Name two leakages, why accuracy misleads, and a robust split.</p>
<p><b>A:</b></p>
<ul>
<li><b>Overlap leakage:</b> neighbouring windows are near-duplicates across train/test.</li>
<li><b>Entity/robot leakage:</b> same robots appear in both sides → robot-specific signatures leak.</li>
<li>High accuracy reflects interpolation on known robots/sessions, not generalisation to a new factory robot.</li>
<li><b>Fix:</b> group split by robot (leave-one-robot-out / grouped CV); optionally also hold out future time blocks; fit all preprocessing (scaling, selection, thresholds) inside training folds only via pipelines. Forces learning transferable failure patterns rather than robot noise.</li>
</ul>
</div>

<h3>Protocol rules</h3>
<ul>
<li>Tune on validation; open test once (optionally retrain on train+val).</li>
<li>Nested CV when tuning and estimating performance together.</li>
<li>Anything learned from data (scaler, feature selection, augmentation, thresholds) must be fit on training folds only.</li>
<li>Walk-forward for ordered data; leave gap $L$ if windows/lags of length $L$ would otherwise cross the cut.</li>
<li>Report mean $\\pm$ spread, baselines, and train/predict cost.</li>
</ul>
<div class="formula-box">
<p><b>Example Q:</b> Features use a 24-hour lag. What gap should you leave in walk-forward?</p>
<p><b>A:</b> Gap of 24 hours (or 24 hourly samples), otherwise boundary windows share information.</p>
</div>

<h3>CMJ evidence</h3>
<p>Participant-aware split can be much harder than a shuffled participant-mixed split. That gap is leakage, not model skill.</p>
`
},
{
id: "w8",
label: "Week 8",
title: "Metrics & Thresholds",
html: `
<div class="callout"><b>Focus:</b> confusion-matrix metrics, imbalance traps, thresholds, ROC vs PR, averaging — with full theory and worked formulas.</div>

<h3>Confusion matrix</h3>
<ul>
<li>TP / TN = correct</li>
<li>FP = false alarm</li>
<li>FN = miss</li>
</ul>

<h3>Accuracy</h3>
$$\\mathrm{Accuracy}=\\frac{TP+TN}{TP+TN+FP+FN}$$
<div class="formula-box">
<ul>
<li>$TP,TN,FP,FN$ as above; denominator = all cases $N$</li>
</ul>
<p><b>Example Q:</b> $TP=100, TN=50, FP=10, FN=5$. Accuracy?</p>
<p><b>A:</b> $150/165\\approx 0.91$. Accuracy treats all errors as equal and is dominated by the majority class.</p>
</div>

<h3>Precision and Recall</h3>
$$\\mathrm{Precision}=\\frac{TP}{TP+FP},\\qquad \\mathrm{Recall}=\\mathrm{Sensitivity}=\\mathrm{TPR}=\\frac{TP}{TP+FN}$$
<div class="formula-box">
<ul>
<li>Precision: of predicted positives, how many are right? (penalises $FP$)</li>
<li>Recall: of actual positives, how many caught? (penalises $FN$)</li>
</ul>
<p><b>Example Q:</b> $TP=3, FP=1, FN=1$. Precision and recall?</p>
<p><b>A:</b> Precision $=3/4=0.75$. Recall $=3/4=0.75$.</p>
</div>

<h3>Specificity and FPR</h3>
$$\\mathrm{Specificity}=\\frac{TN}{TN+FP},\\qquad \\mathrm{FPR}=\\frac{FP}{TN+FP}=1-\\mathrm{Specificity}$$
<div class="formula-box">
<p><b>Example Q:</b> $TN=50, FP=10$. Specificity and FPR?</p>
<p><b>A:</b> $50/60\\approx 0.833$; FPR $=10/60\\approx 0.167$.</p>
</div>

<h3>F1 and balanced accuracy</h3>
$$F_1=\\frac{2\\cdot \\mathrm{Precision}\\cdot \\mathrm{Recall}}{\\mathrm{Precision}+\\mathrm{Recall}}=\\frac{2TP}{2TP+FP+FN}$$
<div class="formula-box">
<ul>
<li>Harmonic mean: high only if both precision and recall are high</li>
<li>Balanced accuracy = mean recall across classes (binary: mean of sensitivity and specificity)</li>
</ul>
<p><b>Example Q:</b> Precision $=1$, Recall $=0.75$. F1?</p>
<p><b>A:</b> $2\\cdot 1\\cdot 0.75/(1+0.75)=1.5/1.75\\approx 0.857$.</p>
</div>

<h3>Imbalance trap (exam Q2C)</h3>
<div class="formula-box">
<p><b>Example Q:</b> Motor failure is $0.1\\%$ of data. Why is accuracy invalid alone? Suggest two metrics and how they penalise misses vs false alarms.</p>
<p><b>A:</b> Always-negative gets $\\approx 99.9\\%$ accuracy while catching no failures (Zero-R style). Use <b>Recall</b> (penalises $FN$/missed failures) and <b>PR-AUC or F1</b> (precision penalises $FP$/false alarms; PR focuses on positive-class quality under imbalance). Balanced accuracy can also be reported.</p>
</div>

<h3>Thresholds</h3>
<ul>
<li>Default binary threshold $0.5$ / argmax is often wrong under imbalance or unequal costs.</li>
<li>Lower threshold → more predicted positives → higher recall, usually lower precision.</li>
<li>If misses cost more than alarms (falls, motor failures), lower the threshold.</li>
<li>Choose threshold on validation only (never on test).</li>
<li>ROCKET’s Ridge head often lacks <code>predict_proba</code>; use <code>decision_function</code> or swap the head for curves.</li>
</ul>

<h3>ROC vs PR</h3>
<ul>
<li><b>ROC-AUC:</b> ranking quality across thresholds (TPR vs FPR). Can look strong with many TNs because FPR stays small.</li>
<li><b>PR-AUC:</b> precision-recall trade-off for the positive class; usually more informative for rare events.</li>
<li>PR random baseline ≈ positive prevalence (e.g. $5\\%$ positives ⇒ $\\approx 0.05$).</li>
</ul>

<h3>Averaging</h3>
<table>
<tr><th>Scheme</th><th>Idea</th><th>Use when</th></tr>
<tr><td>Macro</td><td>metric per class, then unweighted mean</td><td>rare classes matter equally</td></tr>
<tr><td>Weighted</td><td>per-class metric weighted by support</td><td>reflect frequencies (can hide minority failure)</td></tr>
<tr><td>Micro</td><td>pool TP/FP/FN then compute</td><td>global view; single-label multiclass micro-F1 = accuracy</td></tr>
</table>
`
},
{
id: "w9",
label: "Week 9",
title: "Benchmarking & CD Diagrams",
html: `
<div class="callout"><b>Focus:</b> multi-dataset comparison, ranks, Wilcoxon/Friedman, CD diagrams, MCM, accuracy-vs-cost.</div>

<h3>Hierarchy of evidence</h3>
<ol>
<li>One run on one dataset</li>
<li>CV / resamples on one dataset</li>
<li>Many algorithms on many datasets</li>
<li>Reproducible code, seeds, and protocol</li>
</ol>
<p>UCR/UEA (+ Multiverse) with fixed splits / stratified resamples are community standards.</p>

<h3>Why not average accuracy alone?</h3>
<p>Datasets differ in difficulty (easy $99\\%$ vs hard $50\\%$). Average accuracy mixes incompatible scales. Better: rank methods per dataset, then analyse average ranks with corrected tests.</p>

<h3>Average rank</h3>
$$\\bar R_j = \\frac{1}{N}\\sum_{i=1}^{N} R_{ij}$$
<div class="formula-box">
<ul>
<li>$N$ = number of datasets</li>
<li>$R_{ij}$ = rank of method $j$ on dataset $i$ (1 = best; ties share average rank)</li>
<li>$\\bar R_j$ = mean rank (lower better)</li>
</ul>
<p><b>Example Q:</b> On 10 datasets, ROCKET ranks sum to $13.5$. Mean rank?</p>
<p><b>A:</b> $13.5/10=1.35$.</p>
</div>

<h3>Statistical tests</h3>
<ul>
<li><b>Two methods:</b> Wilcoxon signed-rank on paired differences (folds or datasets).</li>
<li><b>Many methods:</b> Friedman on ranks; if significant, post-hoc pairwise comparisons (Nemenyi or corrected Wilcoxon).</li>
</ul>

<h3>Critical Difference (CD) diagrams</h3>
<ul>
<li>Classifiers placed by average rank (lower = better).</li>
<li>A <b>clique / connecting bar</b> means: no statistically significant difference under the chosen post-hoc test and $\\alpha$.</li>
<li>No connecting bar ⇒ significant difference.</li>
<li>Used because they combine ranking + multiple-comparison control, unlike raw mean accuracy.</li>
</ul>
<div class="formula-box">
<p><b>Example Q:</b> ROCKET and QUANT are connected by a bar; ROCKET and RF are not. Meaning?</p>
<p><b>A:</b> ROCKET vs QUANT: not significantly different. ROCKET vs RF: significant difference (ROCKET better if it has better rank). This is why CD diagrams beat “just compare average accuracy”.</p>
</div>
<p>Caveats: tiny margins can flip ranks; conclusions can change when methods are added/removed; with many methods clique bars can overlap.</p>

<h3>MCM and practical reporting</h3>
<ul>
<li><b>Multiple Comparison Matrix:</b> pairwise wins/ties/losses + $p$-values; no forced transitivity.</li>
<li>Also report runtime/memory: accuracy at what cost?</li>
<li>Bake-off lesson: MR-Hydra often near top accuracy with far less train time than heavy ensembles like HC2.</li>
</ul>

<h3>Good evaluation report checklist</h3>
<ul>
<li>Leakage-aware protocol</li>
<li>Per-dataset scores and ranks</li>
<li>Corrected statistical comparison (CD and/or MCM)</li>
<li>Cost (time/memory/failures)</li>
<li>Separate statistical significance from practical significance</li>
</ul>
`
},
{
id: "w11",
label: "Week 11",
title: "TS Extrinsic Regression",
html: `
<div class="callout"><b>Focus:</b> identify TSER vs forecasting/classification; evaluate with RMSE/MAE/$R^2$; baselines and accuracy-vs-runtime.</div>

<h3>Task definition</h3>
<p>TSER learns a mapping from a series $X \\in \\mathbb{R}^{C \\times L}$ to a continuous scalar $y \\in \\mathbb{R}$ that is <b>not</b> a future value of $X$.</p>
<div class="formula-box">
<ul>
<li>$C$ = channels; $L$ = length</li>
<li>$y$ = continuous extrinsic target</li>
</ul>
<p><b>Example Q:</b> Predict next-hour temperature from past temperature — TSER or forecasting?</p>
<p><b>A:</b> Forecasting. Spectroscopy → lactose amount is TSER. Fail within 7 days yes/no is classification.</p>
</div>

<h3>Ground-truth test</h3>
<ul>
<li>$y$ is future values of $X$ → forecasting</li>
<li>$y$ is a category / yes-no → classification</li>
<li>$y$ is a different continuous quantity → TSER</li>
</ul>

<h3>TSER vs forecasting</h3>
<table>
<tr><th></th><th>Forecasting</th><th>TSER</th></tr>
<tr><td>Target</td><td>future of same series</td><td>extrinsic scalar</td></tr>
<tr><td>Where signal sits</td><td>often recent / seasonal lags</td><td>can be anywhere in the series</td></tr>
<tr><td>Sample setup</td><td>many windows from one long stream</td><td>usually one series = one example</td></tr>
<tr><td>Key risk</td><td>overlap / future leakage across windows</td><td>still need leakage-aware splits</td></tr>
</table>

<h3>RMSE</h3>
$$\\mathrm{RMSE}=\\sqrt{\\frac{1}{n}\\sum_{i=1}^{n}(y_i-\\hat y_i)^2}$$
<div class="formula-box">
<ul>
<li>$y_i$ = true target; $\\hat y_i$ = prediction; $n$ = #test cases</li>
<li>Same units as $y$; large errors penalised more (squared)</li>
</ul>
<p><b>Example Q:</b> Errors $[2,-1,2]$. RMSE?</p>
<p><b>A:</b> $\\sqrt{(4+1+4)/3}=\\sqrt{3}$.</p>
</div>

<h3>MAE</h3>
$$\\mathrm{MAE}=\\frac{1}{n}\\sum_{i=1}^{n}|y_i-\\hat y_i|$$
<div class="formula-box">
<ul>
<li>Mean absolute error; more robust to outliers than RMSE</li>
</ul>
<p><b>Example Q:</b> Same errors $[2,-1,2]$. MAE?</p>
<p><b>A:</b> $(2+1+2)/3=5/3$.</p>
</div>

<h3>$R^2$</h3>
$$R^2=1-\\frac{\\sum_i(y_i-\\hat y_i)^2}{\\sum_i(y_i-\\bar y)^2}$$
<div class="formula-box">
<ul>
<li>Numerator = residual sum of squares</li>
<li>Denominator = total sum of squares around mean $\\bar y$</li>
<li>$R^2\\le 0$ ⇒ no better than predicting the mean (Dummy)</li>
</ul>
<p><b>Example Q:</b> Residual SS equals total SS around the mean. $R^2$?</p>
<p><b>A:</b> $R^2=0$; matches Dummy/mean predictor.</p>
</div>

<h3>Workflow and methods</h3>
<ol>
<li>Inspect target distribution (skew, discrete levels, tiny $N$).</li>
<li>Raw MTS → features (stats / ROCKET / QUANT / …) → tabular regressor (RidgeCV / RF / RotF).</li>
<li>Score held-out series against Dummy baseline and runtime.</li>
</ol>
<ul>
<li>Strong baselines: raw + Rotation Forest; FreshPRINCE (TSFresh + RotF).</li>
<li>Feature collections: seven-number summary, Catch22, TSFresh (~800), hctsa (huge/slow).</li>
<li>2024 TSER comparisons: DrCIF stood out among compared methods; QUANT often competitive accuracy at much lower runtime.</li>
<li>Across datasets: compare ranks (CD/MCM) on RMSE — do not average raw RMSE (scale-dependent).</li>
<li>On tiny datasets, RMSE gaps can be noisy — runtime comparisons may be the robust message.</li>
</ul>
`
}
];
