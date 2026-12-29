# neuralnetwork-id — script sources

Script for `NeuralNetworkId` (composition `NeuralNetworkId`, `out/neuralnetworkid.mp4`).
**This video is built from the user's own uploaded Indonesian voice recording**
(`public/narration/neuralnetwork-id/neuralnetwork.wav`, 60.5 s, 129 words), so the
script is a verbatim transcript — transcribed with faster-whisper (`small`, id,
probability 1.00), then the audio was levelled to −16 LUFS (measured −21.9 → +5.9 dB).

Claims in the script, each traced to a source:

| Claim | Source |
|---|---|
| "Neural Network" = "jaringan saraf tiruan" (artificial neural network) | Wikipedia "Artificial neural network" — the standard Indonesian term |
| Inspired by how the human brain works; built from small units called artificial neurons | Wikipedia "Artificial neural network" §History; McCulloch & Pitts (1943) "A logical calculus of the ideas immanent in nervous activity" — the first mathematical model of a neural network |
| Data flows through an input layer, hidden layer(s), and on to outputs | Standard feed-forward architecture (goodfellow, Bengio & Courville, *Deep Learning*, 2016, ch. 6) |
| Each neuron processes information and passes it to other neurons | Same — artificial neuron: weighted inputs → sum → activation → forward |
| Weights start wrong and are improved during training based on error | Rumelhart, Hinton & Williams (1986), "Learning representations by back-propagating errors" — *Nature* 323 |
| More data and training → better pattern recognition | Standard ML result; see *Deep Learning* (2016), ch. 5 (capacity / generalisation) |
| This is the foundation of deep learning | Hinton, LeCun & Bengio (2015), "Deep learning" — *Nature* 521 |
| AI recognises images, understands speech, generates text like a human | Applications of deep learning — CNNs for images (Krizhevsky et al. 2012), RNN/transformer speech & text |

Notes:
- ASR rendered the last word as "tekst" — corrected to "teks" (Indonesian spelling)
  in the transcript; the spoken word in the WAV is unchanged.
- No slogans invented; every on-screen term is drawn from the spoken script.
