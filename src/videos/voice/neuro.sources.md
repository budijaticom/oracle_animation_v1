# neuro — sources

All spoken claims trace here. Numbers/years as read aloud: 86, 1943, 1958,
1986. This video answers two questions: how a neural network works, and how
it was adopted from the human brain. No source, no claim.

## The brain's starting fact

- "Your brain runs on about 86 billion neurons."
  - Azevedo et al. 2009 (J. Comp. Neurol. 513:532–541), Herculano-Houzel's
    isotropic-fractionator ("brain soup") count: adult male human brain =
    **86.1 ± 8.1 billion neurons** (not the textbook "100 billion" that was
    never actually counted; the figure has since been qualified, so we say
    "about").
  - Neurons signal each other at **synapses**; the sending side is the axon
    terminal, the receiving side is a dendrite. Standard neuroanatomy (any
    textbook, e.g. Kandel *Principles of Neural Science* ch. 2).

## How a real neuron works (the part we borrow)

- "One neuron takes in signals through branches called dendrites, adds them
  up, and if the total is strong enough, it fires down one long cable, the
  axon."
  - Kandel *Principles of Neural Science*; the standard integrate-and-fire
    picture: dendrites receive excitatory/inhibitory inputs, the soma
    integrates them, and when the membrane potential crosses a threshold the
    neuron produces an action potential that travels down the axon.
  - "So each signal has a strength": synapses differ in how strongly they
    drive the receiving cell — the basis of the "weight" analogy.

## The 1943 borrowing

- "In 1943, Warren McCulloch and Walter Pitts copied that into a recipe."
  - McCulloch & Pitts, "A Logical Calculus of the Ideas Immanent in Nervous
    Activity", Bulletin of Mathematical Biophysics 5 (1943): the first
    mathematical model of a neural network. Widely described (e.g. Jordan &
    Russell 1998) as the first mathematical model relating computation and
    the brain; described the neuron as an all-or-none **threshold unit**.
- "Number the inputs, give each one a weight, add them up, and fire if the
  total passes a threshold."
  - McCulloch-Pitts unit: weighted sum of inputs, output 1 if the sum meets
    threshold, else 0 — the "artificial neuron" still the atom of every
    network built since (e.g. Fermi wiki "Biological Inspiration for Neural
    Networks"; Quantum Zeitgeist's McCulloch-Pitts explainer).

## Rosenblatt's learning machine

- "In 1958, Frank Rosenblatt's perceptron learned by nudging those weights
  up and down until its answers stopped being wrong."
  - Rosenblatt, "The Perceptron: A Probabilistic Model…", Psychological
    Review 65:6 (1958); the Mark I Perceptron hardware (1958–1960, Cornell
    Aeronautical Laboratory) stored weights in motor-driven potentiometers
    that physically turned when the machine made an error.
  - "Nobody typed a single rule": knowledge came from examples + error-driven
    weight updates, not hand-written rules — the founding idea of machine
    learning (Things Have History; storyofai.net on the 1958 announcement).

## Layers

- "Today's networks stack millions of these units in layers: an input layer,
  hidden layers in the middle, and an output layer."
  - Standard deep-learning architecture: input/hidden/output feedforward
    layers (e.g. TechTarget; Vinod Sharma; every DL text — Goodfellow et al.
    *Deep Learning* ch. 6). Early layers learn simple features, deeper
    layers combine them (hierarchical feature learning, standard textbook
    account).

## Training (backpropagation)

- "In 1986, backpropagation showed how to trace each wrong answer back to
  the weights that caused it, and nudge them."
  - Rumelhart, Hinton & Williams, "Learning representations by
    back-propagating errors", Nature 323 (9 Oct 1986): repeatedly adjusts
    connection weights to minimise the difference between actual and desired
    output; hidden units come to represent important features of the task.
    Still the standard way to train most neural networks.
- "See a dog, miss, adjust, repeat": training = iterate examples, measure
  error, update weights (gradient descent). Standard.

## The honest caveat

- "It's a loose borrowing, not a copy."
  - Artificial neurons are a drastic simplification: real neurons fire timed
    spikes, change with time, use many chemical messengers; an artificial
    unit is a weighted sum plus an activation function (Fermi wiki;
    upistudy "From Brain Cell to Artificial Neuron": "it's a loose
    inspiration, not a copy").

## Why the borrowing matters (payoff)

- "It turned a cell biology fact into a recipe a computer could run."
  - Framing claim that follows from the above sources, not a new fact:
    McCulloch-Pitts (1943) → Rosenblatt (1958) → backprop (1986) is the
    documented lineage of the borrowing.

## Not spoken (kept for a possible follow-up)

- Herculano-Houzel: only ~19% of neurons are in the cerebral cortex; ~69 bn
  in the cerebellum. Too much for one 50-second video.
- Hebb 1949 "fire together, wire together" — a rule for *how* the brain
  strengthens synapses; a different borrowing than the McCulloch-Pitts one.
  Better as its own beat in a learning-memory video.
- Brains learn locally at the synapse; backprop needs a global error signal
  (shodh-memory "Learning Without Backpropagation") — nuance for a
  brain-vs-AI comparison video.
