# Sources — why-ai-smarter-faster

Topic: "Why is AI getting smarter and faster?" (English, kinetic-typography
explainer). Every claim in `whyai.txt` maps to a source below.

## 1. Training compute has grown ~4× per year since 2010 (doubling every ~6 months)

- Epoch AI, "Compute Trends Across Three Eras of Machine Learning"
  (Sevilla et al. 2022, arXiv 2202.05924): training compute for notable ML
  models doubled roughly every 6 months between 2010 and 2022 (5.6-month
  doubling time, ~0.7 OOMs/year; pre-deep-learning era: ~20 months).
- Epoch AI 2024 update ("Training compute of frontier AI models grows by
  4–5x per year"): 4.1×/year between 2010 and May 2024, consistent with the
  2022 estimate.
- The "10 billion× since 2010" figure appears in Epoch's 2022 summary:
  "training compute has grown by a factor of 10 billion since 2010."
  (Our World in Data's 2025 data insight repeats the same 6-month doubling.)
- https://arxiv.org/abs/2202.05924
- https://epoch.ai/blog/compute-trends
- https://epoch.ai/blog/training-compute-of-frontier-ai-models-grows-by-4-5x-per-year
- https://ourworldindata.org/data-insights/since-2010-the-training-computation-of-notable-ai-systems-has-doubled-every-six-months

## 2. Before 2010, compute grew with Moore's law (~20-month doubling); now ~6 months

- Same Sevilla et al. 2022 paper: pre-DL era doubling time ~20–21 months,
  roughly in line with Moore's law; deep-learning era ~5–6 months.
- https://arxiv.org/abs/2202.05924

## 3. Why more compute → smarter: smooth scaling laws

- Kaplan et al. 2020, "Scaling Laws for Neural Language Models"
  (arXiv 2001.08361): loss falls as a smooth power law with model size N,
  data D, and compute C, spanning 6–8 orders of magnitude, with no signs of
  bending; doubling N multiplies loss by ~0.95 (i.e. small, steady gains).
- https://arxiv.org/abs/2001.08361

## 4. "Faster" — better algorithms: compute needed for a fixed score halves every ~8 months

- Ho, Besiroglu et al. 2024, "Algorithmic progress in language models"
  (Epoch AI / NeurIPS 2024, arXiv 2403.05812): since 2012 the compute needed
  to reach a given language-modeling performance has halved roughly every 8
  months (95% CI 5–14 months) — faster than Moore's 2-year hardware clock.
  Shapley analysis: 60–95% of gains came from scaling compute/data; 5–40%
  from algorithmic innovation (we say "on top of", not "the whole story").
- MIT CSAIL and New Scientist both report the 8-month figure for the public.
- https://arxiv.org/abs/2403.05812
- https://epoch.ai/publications/algorithmic-progress-in-language-models
- https://www.csail.mit.edu/news/recurrent-networks-gpt-4-measuring-algorithmic-progress-language-models

## 5. "Faster" — the 2017 Transformer: whole sentence at once, not word-by-word

- Vaswani et al. 2017, "Attention Is All You Need" (NeurIPS 2017): the
  Transformer drops recurrence, so a sentence is processed in parallel;
  translation SOTA trained in 3.5 days on 8 GPUs, "a small fraction of the
  training costs of the best models in the literature." Google's blog
  version: "up to an order of magnitude" faster training, a much better
  fit for parallel hardware (GPUs/TPUs).
  RNNs read left-to-right, O(n) sequential steps; self-attention is O(1)
  sequential steps per position, connectable in one parallel pass.
- https://arxiv.org/abs/1706.03762
- https://research.google/blog/transformer-a-novel-neural-network-architecture-for-language-understanding

## 6. "Faster" — the chips: 2× FLOPs every ~2.3 years, plus a 10× jump from lower precision

- Hobbhahn, Heim, Aydos et al. 2023, "Trends in machine learning hardware"
  (Epoch AI, 47 ML accelerators 2010–2023): FLOP/s performance doubles
  every 2.3 years; switching from FP32 to tensor-FP16 gave a further 10×.
  Epoch's 2024 data insight restates it as "36% per year" raw compute.
- https://epoch.ai/publications/trends-in-machine-learning-hardware
- https://epoch.ai/data-insights/peak-performance-hardware-on-different-precisions

## 7. Concrete consequence example (used only in the payoff, optional)

- NVIDIA HGX datasheets: H100 trains GPT-3-175B up to ~4–5× faster than
  A100 (2020 → 2022) on the same model.
- https://developer.nvidia.com/blog/nvidia-sets-new-generative-ai-performance-and-scale-records-in-mlperf-training-v4-0
- (We keep the payoff abstract in the script — "three curves, stacked,
  multiplying" — so no specific model-claim is needed beyond the three
  sourced rates above.)
