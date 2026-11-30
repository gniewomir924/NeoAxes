/* NeoMind data: 8 philosophical axes, 24 thought experiments, 18 schools of thought.
   The axes, the weights and the schools are the author's design, not clusters found in survey data.
   Option format: [text, name of the position, {axis: weight}]. The first axis listed is the one the
   question is about (full weight); any further axes count half. Weights run from -1 (left pole) to +1 (right pole). */
window.NEO_MIND = {
  axes: [
    { id: "self", name: "The self", L: "Enduring soul", R: "Passing pattern", c: "CULT", adjL: "Soulbound", adjR: "Fluid", nounL: "Keeper", nounR: "Wanderer", blurb: "Is there a lasting you underneath, or only a changing pattern?" },
    { id: "mind", name: "Mind", L: "Beyond matter", R: "Wholly physical", c: "TECH", adjL: "Luminous", adjR: "Physicalist", nounL: "Mystic", nounR: "Engineer", blurb: "Is consciousness something matter does, or something more?" },
    { id: "will", name: "Free will", L: "Free", R: "Determined", c: "NAT", adjL: "Unbound", adjR: "Fated", nounL: "Author", nounR: "Weaver", blurb: "Could you have chosen otherwise, or was it always settled?" },
    { id: "know", name: "Knowledge", L: "Reason and certainty", R: "Experience and doubt", c: "LIB", adjL: "Rigorous", adjR: "Doubting", nounL: "Architect", nounR: "Skeptic", blurb: "Does knowledge rest on pure reason or on fallible experience?" },
    { id: "real", name: "Reality", L: "Discovered", R: "Constructed", c: "INST", adjL: "Grounded", adjR: "Constructive", nounL: "Cartographer", nounR: "Maker", blurb: "Is the world found as it is, or shaped by the minds that carve it up?" },
    { id: "duty", name: "Right action", L: "Rules and duties", R: "Outcomes", c: "ECON", adjL: "Principled", adjR: "Consequential", nounL: "Guardian", nounR: "Steward", blurb: "Is an act right by its kind, or by what it brings about?" },
    { id: "good", name: "Moral truth", L: "Universal", R: "Made by us", c: "ECOL", adjL: "Universalist", adjR: "Constructivist", nounL: "Witness", nounR: "Negotiator", blurb: "Is morality found in the world or built by people?" },
    { id: "mean", name: "Meaning", L: "Given", R: "Made", c: "FORCE", adjL: "Anchored", adjR: "Self-authoring", nounL: "Pilgrim", nounR: "Creator", blurb: "Does a life get its meaning from beyond, or from what we make of it?" }
  ],

  questions: [
    { id: "fork", ax: "self", quick: 1, title: "The Fork",
      s: "A clinic offers a procedure. A scanner builds a perfect copy of you, with all your memories and your character, while you sit and watch. By tomorrow the original body will be painlessly retired, by agreement.",
      ask: "Does the original you lose anything?",
      why: "A version of Derek Parfit’s “branch-line” case. Answers split on what a person is: a pattern of memory and character that can exist twice, a particular body or thread of experience, an immaterial soul, or nothing deep at all.",
      o: [
        ["Nothing. Both of us are me, and the pattern carries on.", "Psychological continuity", { self: 0.7, mind: 0.4 }],
        ["Everything. The copy is someone new who happens to remember my life.", "Bodily or biological identity", { self: -0.3, mind: 0.3 }],
        ["The copy lacks my soul, my inner light. No machine can duplicate that.", "Soul view", { self: -0.9, mind: -0.8 }],
        ["There is no fixed “me” to lose. “Original” and “copy” are labels for similar events.", "No-self view", { self: 1, mind: 0.2 }]
      ] },
    { id: "stranger", ax: "self", title: "The Stranger Tomorrow",
      s: "Doctors warn that tomorrow you will wake with no memories and a different personality, in your own body. That person will go through a painful treatment unless you pay a large sum tonight.",
      ask: "Is that person you?",
      why: "It tests the link between identity and what you owe your future self. If memory and character carry the “you”, a total change ends you; if a body, a soul or a continuous life carries it, you survive. Parfit argued the question may be less deep than it feels.",
      o: [
        ["Yes. Same body, same life. Memories and character come and go.", "Animalism", { self: -0.35, mind: 0.4 }],
        ["Yes. Something in me persists beneath memory and personality.", "Enduring self", { self: -0.9, mind: -0.6 }],
        ["No. Without my memories and character, that is someone else.", "Psychological criterion", { self: 0.45 }],
        ["To a degree. Identity comes in degrees; it was never the deep fact it feels like.", "Reductionism about persons", { self: 0.9 }]
      ] },
    { id: "swap", ax: "mind", title: "The Slow Swap",
      s: "Surgeons replace your neurons one at a time with tiny circuits that behave identically. Your speech and behavior never change. After the last swap you still say you feel exactly as before.",
      ask: "Is anyone still home?",
      why: "Known as the fading-qualia or neuron-replacement case (Chalmers, Searle and others). It asks whether consciousness depends on what a brain does, on what it is made of, or on something neither of those captures.",
      o: [
        ["Yes. If the functioning is identical, so is the experience.", "Functionalism", { mind: 0.75, self: 0.3 }],
        ["No. Living tissue does something circuits cannot. The light dims without anyone noticing.", "Biological naturalism", { mind: 0.2 }],
        ["Unclear, but experience is not made of matter at all, so swapping parts settles nothing.", "Dualism", { mind: -0.9, self: -0.5 }],
        ["The question assumes an inner light that was never there. “Someone home” is a story the brain tells.", "Illusionism", { mind: 1, self: 0.6 }]
      ] },
    { id: "mary", ax: "mind", quick: 1, title: "Mary’s Room",
      s: "Mary is a color scientist who has lived her whole life in a black-and-white room. She knows every physical fact about vision. One day she steps outside and sees a red rose.",
      ask: "Does she learn something new?",
      why: "Frank Jackson’s knowledge argument. If Mary learns something, critics of physicalism say, then there are facts about experience that physical science leaves out. Physicalists reply that she gains an ability, or that the setup misleads our imagination.",
      o: [
        ["Yes: what red looks like. So physical facts leave out something real about consciousness.", "Knowledge argument", { mind: -0.8 }],
        ["Yes, but a new skill, not a new fact. The physical story is still complete.", "Ability hypothesis", { mind: 0.55, know: 0.2 }],
        ["No. If she truly knew everything physical she would already know. Our imagination fails, not physics.", "Strict physicalism", { mind: 0.9, know: -0.3 }],
        ["We can’t judge. Nobody can really imagine knowing “everything physical”, so the setup defeats itself.", "Doubt about the thought experiment", { mind: 0, know: 0.5 }]
      ] },
    { id: "envelope", ax: "will", quick: 1, title: "The Sealed Envelope",
      s: "A neuroscientist’s machine reads your brain and writes down, ten seconds early, which of two buttons you will press. It has never been wrong. She hands you the sealed envelope and lets you choose.",
      ask: "Are you free to press either button?",
      why: "A modern take on fate versus choice, inspired by Libet-style experiments and Laplace’s demon. It separates those who think freedom needs open alternatives from those who think it needs only the right kind of cause.",
      o: [
        ["Yes. I am free when I act from my own reasons, even if those reasons are predictable.", "Compatibilism", { will: 0.1 }],
        ["Yes, and a perfect prediction is impossible. A real choice leaves the future open.", "Libertarian free will", { will: -0.9, mind: -0.3 }],
        ["No. The envelope shows my choice was settled before I felt it. Freedom is a feeling.", "Hard determinism", { will: 0.95, mind: 0.4 }],
        ["I can’t explain it, but to deliberate at all is to treat myself as free.", "The practical standpoint", { will: -0.5, duty: -0.3 }]
      ] },
    { id: "brain", ax: "will", title: "The Complete Account",
      s: "Imagine a full and undeniable account of every cause that led a person to commit a serious crime: genes, upbringing, one terrible week. Nothing in it is missing.",
      ask: "Can we still blame them?",
      why: "It probes moral responsibility under determinism: the debate between libertarians, compatibilists and hard determinists, and P. F. Strawson’s reply that blame is part of how persons relate to each other.",
      o: [
        ["Yes. They chose. Causes explain but do not excuse.", "Responsibility through free choice", { will: -0.8, duty: -0.4 }],
        ["Yes, if the act flowed from their own values and they could respond to reasons.", "Compatibilist responsibility", { will: 0.1 }],
        ["Not in the deep sense. We should protect others and reform offenders, without hatred.", "Hard determinism", { will: 0.9, duty: 0.5 }],
        ["Blame is a practice we cannot abandon. Resentment and gratitude are part of being persons together.", "Strawsonian view", { will: 0.35, good: 0.4 }]
      ] },
    { id: "sim", ax: "know", quick: 1, title: "The Perfect Simulation",
      s: "You are shown a proof that your whole life could be running inside a perfect simulation, indistinguishable from the real world. Nothing you could ever observe would reveal it.",
      ask: "Can you know the world around you is real?",
      why: "Descartes’ evil-demon doubt, updated as the simulation argument. Rationalists look for certainties that reason can reach, empiricists accept fallible knowledge from experience, skeptics suspend judgment, pragmatists ask what the doubt changes.",
      o: [
        ["Yes. I at least know I exist and that logic holds. Certainty starts there and builds outward.", "Cartesian rationalism", { know: -0.9, mind: -0.2 }],
        ["Yes, well enough. All knowledge is provisional, and this belief has earned its place.", "Fallibilist empiricism", { know: 0.35, mind: 0.2 }],
        ["No. I cannot rule it out, so I should hold the question open.", "Skepticism", { know: 0.95 }],
        ["It doesn’t matter. If the simulation is consistent, it is as real as anything gets.", "Pragmatism", { know: 0.4, real: 0.6 }]
      ] },
    { id: "clash", ax: "know", title: "Proof Against Experiment",
      s: "A proof you can follow step by step shows that something must be true. A careful experiment, repeated many times, shows that it is not.",
      ask: "Which do you trust?",
      why: "A clash between two sources of knowledge, reason and observation. It echoes the rationalist–empiricist divide and Quine’s picture of belief as a web in which any strand can be revised.",
      o: [
        ["The proof. Pure reasoning is more secure than the senses, so the experiment must hide an error.", "Rationalism", { know: -0.9 }],
        ["The experiment. A proof is only as good as its premises, and the world has the last word.", "Empiricism", { know: 0.7 }],
        ["Neither fully. I would suspend judgment until something gives.", "Skepticism", { know: 0.9 }],
        ["Whichever is cheaper to revise. Beliefs form a web, and logic and observation can both change.", "Holism", { know: 0.2, real: 0.2 }]
      ] },
    { id: "mountain", ax: "real", quick: 1, title: "The Last Observer",
      s: "Suppose every conscious being vanished tomorrow. The mountains, the oceans and the stars would remain, with nobody left to look at them.",
      ask: "In what sense would the world still exist?",
      why: "The realism–idealism question, in the spirit of Locke’s primary and secondary qualities and Berkeley’s “to be is to be perceived”. It asks how much of the world is found and how much is contributed by minds.",
      o: [
        ["In every sense. The world is exactly as it is whether or not anyone is there to know it.", "Realism", { real: -0.95 }],
        ["Shape and mass would remain. Color, beauty and meaning would vanish with us.", "Qualified realism", { real: -0.45, mind: 0.1 }],
        ["Only as one way of carving it up. Categories like “mountain” are ours, not nature’s.", "Constructivism", { real: 0.7 }],
        ["To exist is to be perceived or thought. Without minds there is no world to speak of.", "Idealism", { real: 1, mind: -0.7 }]
      ] },
    { id: "pluto", ax: "real", title: "The Vote on Pluto",
      s: "Astronomers vote that Pluto is no longer a planet. Nothing about Pluto itself has changed.",
      ask: "What did the vote change?",
      why: "A test of natural kinds against conventions. Realists hold that nature has joints our words can track. Constructivists and deflationists hold that many of our categories are drawn for our own purposes.",
      o: [
        ["Nothing real. There is a fact about what planets are, and the vote found it or missed it.", "Natural kinds", { real: -0.85 }],
        ["Only our word. “Planet” is a human category and we may draw it where it is useful.", "Conventionalism", { real: 0.7, good: 0.1 }],
        ["Our map, not the territory. Pluto’s properties are real, but where we draw lines is partly a choice.", "Moderate pluralism", { real: -0.05 }],
        ["Nothing deep. Once we agree what the word means, there is nothing left to argue about.", "Deflationism", { real: 0.45, know: 0.2 }]
      ] },
    { id: "promise", ax: "duty", title: "The Promise",
      s: "You promised a dying friend that you would give their savings to the small museum they loved. Years later you learn that the same money given to a clinic would save hundreds of lives.",
      ask: "What do you owe?",
      why: "A clash between duties to a person and the aggregate good, in the style of W. D. Ross’s promise cases and Peter Singer’s arguments for effective giving. Virtue ethicists and anti-realists decline the framing.",
      o: [
        ["Keep the promise. Duties to individuals cannot be traded against totals.", "Deontology", { duty: -0.85, good: -0.4 }],
        ["Give to the clinic. Promises matter for the good they do, and hundreds of lives outweigh a museum.", "Consequentialism", { duty: 0.95 }],
        ["Ask what a wise, loyal and compassionate person would do. No formula captures it.", "Virtue ethics", { duty: 0, good: -0.3 }],
        ["Neither is correct in itself. It depends on what you and your community actually value.", "Moral constructivism", { good: 0.7 }]
      ] },
    { id: "bridge", ax: "duty", quick: 1, title: "The Footbridge",
      s: "A runaway cart will kill five workers. You cannot reach the switch, but you can push a heavy stranger off a footbridge into its path. He will die, and the five will live.",
      ask: "Do you push him?",
      why: "The footbridge variant of the trolley problem (Philippa Foot, Judith Jarvis Thomson). Most people accept pulling a switch but resist the push, which makes this a probe of rules, outcomes and intuition.",
      o: [
        ["Yes. Five lives outweigh one, and it does not matter how the one is used.", "Act consequentialism", { duty: 0.9 }],
        ["No. Using a person as a tool is wrong, whatever the arithmetic says.", "Deontological constraint", { duty: -0.9, good: -0.3 }],
        ["I don’t know. My gut says no and my math says yes, and both are evidence.", "Intuitionism", { duty: -0.1, know: 0.2 }],
        ["No rule settles it. Evolution gave us these reactions, and there is no deeper fact to find.", "Moral anti-realism", { duty: 0.1, good: 0.8 }]
      ] },
    { id: "court", ax: "good", title: "The Distant Court",
      s: "In a distant society, criticizing the ruler is the gravest crime, and almost everyone sincerely believes this is just. You are convinced it is unjust.",
      ask: "Are you right?",
      why: "It tests whether morality is universal or relative to cultures. Universalists, naturalists, relativists and expressivists give four different accounts of what “unjust” would mean here.",
      o: [
        ["Yes. Some things are wrong everywhere, whatever a culture believes.", "Universalism", { good: -0.9, duty: -0.2 }],
        ["Right for me, and they are right for them. No view stands outside all cultures.", "Relativism", { good: 0.95, real: 0.4 }],
        ["It depends on whether people are really harmed. Human flourishing, not custom, is the standard.", "Naturalist objectivism", { good: -0.4, duty: 0.3 }],
        ["My reaction is real, but “unjust” voices my attitude rather than reporting a fact.", "Expressivism", { good: 0.7, real: 0.2 }]
      ] },
    { id: "tablet", ax: "good", quick: 1, title: "Who Writes the Rules?",
      s: "One thinker says: “The good is whatever the highest authority commands.” Another replies: “Then if that authority commanded cruelty, cruelty would be good.”",
      ask: "Where do you stand?",
      why: "Plato’s Euthyphro dilemma: is the good good because it is commanded, or commanded because it is good? Your answer shows where you ground morality: independent truth, a source beyond us, agreement, or human nature and history.",
      o: [
        ["The good exists independently. Even a supreme authority would be measured against it.", "Moral realism", { good: -0.9, mean: -0.3 }],
        ["Goodness is grounded in a creator or ultimate source. Without one, nothing is truly good.", "Divine command theory", { good: -0.55, mean: -0.9, mind: -0.3 }],
        ["The good is what free and equal people could agree to live by. Nothing deeper is needed.", "Contractualism", { good: 0.55, duty: -0.2 }],
        ["Morality is a human invention that evolved because it helps us live together. Useful, not cosmic.", "Naturalized constructivism", { good: 0.8, mind: 0.4 }]
      ] },
    { id: "silence", ax: "mean", quick: 1, title: "The Cosmic Silence",
      s: "You learn, with certainty, that the universe has no designer and no plan, and that it will end in cold darkness.",
      ask: "What happens to the meaning of your life?",
      why: "Camus, Sartre and the analytic debate about meaning meet here. Does meaning require a cosmic purpose, can it be objective without one, or is it something we author ourselves?",
      o: [
        ["Nothing is lost. Love, knowledge and beauty have real value without any cosmic plan.", "Objective naturalism", { mean: -0.35, good: -0.5 }],
        ["I author it. Meaning is what I choose and commit to.", "Existentialism", { mean: 0.95, will: -0.5 }],
        ["It is absurd. The search for meaning meets silence, and the honest answer is to live fully anyway.", "Absurdism", { mean: 0.55, know: 0.3 }],
        ["The premise fails. Purpose is built into nature and into what a human life is for.", "Teleology", { mean: -0.95, real: -0.5 }]
      ] },
    { id: "easel", ax: "mean", title: "The Last Painting",
      s: "You are the last human. Soon no one will ever experience anything again. You can finish a great painting that nobody will see, or spend your last days in simple pleasure.",
      ask: "Does the painting matter?",
      why: "Inspired by Samuel Scheffler’s “doomsday” thought experiments. It asks whether things matter independently of anyone to appreciate them, or only because someone cares.",
      o: [
        ["Yes. Beauty and excellence are worth creating even with no audience.", "Objective value", { mean: -0.6, good: -0.4 }],
        ["Only because I care about it. That is all “mattering” ever was.", "Subjectivism about value", { mean: 0.85, good: 0.5 }],
        ["Neither matters. With no one left, nothing does.", "Nihilism", { mean: 0.4, good: 0.7 }],
        ["Only experience matters, so I would choose the pleasure.", "Hedonism", { mean: 0.3, duty: 0.5 }]
      ] }
    ,
    { id: "prince", ax: "self", title: "The Prince and the Cobbler",
      s: "A magician swaps the memories and character of a prince and a cobbler. Each wakes in the other’s body, convinced he is the person whose life he remembers.",
      ask: "Who is the prince now?",
      why: "John Locke’s prince-and-cobbler case, the root of the memory theory of identity. Choosing the body, the memories, an immaterial soul or a convention shows what you think a person is.",
      o: [
        ["The one who remembers being the prince. Memory and character make the person.", "Memory theory", { self: 0.5 }],
        ["The one in the prince’s body. Memories are just stored data that moved.", "Animalism", { self: -0.4, mind: 0.4 }],
        ["Wherever the soul went. We cannot tell by looking, but there is a fact.", "Soul view", { self: -0.9, mind: -0.7 }],
        ["The question forces a yes or no on something that comes in degrees. We could simply decide.", "Conventionalism about identity", { self: 0.8, real: 0.5 }]
      ] },
    { id: "room", ax: "mind", title: "The Room of Symbols",
      s: "A person who knows no Chinese sits in a closed room with a huge rulebook. Notes in Chinese come in. By following the rules, they send back perfect Chinese replies.",
      ask: "Does anything in the room understand Chinese?",
      why: "John Searle’s Chinese Room. It asks whether running the right program is the same as understanding, which divides functionalists, biological naturalists, dualists and behaviorists.",
      o: [
        ["Yes. The whole system understands, even though the person inside does not.", "Systems reply", { mind: 0.7 }],
        ["No. Shuffling symbols is not understanding, however good the replies are.", "Symbols are not enough", { mind: -0.3 }],
        ["No, and no machine ever could. Understanding belongs to a conscious mind, not to mechanisms.", "Dualism", { mind: -0.9, self: -0.4 }],
        ["The question is confused. “Understanding” just is being able to respond this way.", "Behaviorism", { mind: 0.9 }]
      ] },
    { id: "device", ax: "will", title: "The Hidden Device",
      s: "A person decides, for their own reasons, to do a deed. Unknown to them, a device hidden in their brain would have forced the same deed had they hesitated. It never switches on.",
      ask: "Are they responsible?",
      why: "Harry Frankfurt’s counterexample to the idea that responsibility requires the ability to do otherwise. Libertarians, compatibilists and determinists read the case very differently.",
      o: [
        ["Yes. They acted on their own, and the device never mattered.", "Frankfurt-style compatibilism", { will: 0.1 }],
        ["No. They could not have done otherwise, so there was no real freedom.", "Hard determinism", { will: 0.8 }],
        ["Yes, but only if a real alternative stayed open. The device must leave some opening.", "Libertarian free will", { will: -0.8 }],
        ["Alternatives are beside the point. Responsibility is about what the act expresses of them.", "Character-based responsibility", { will: 0.2, duty: -0.2 }]
      ] },
    { id: "clock", ax: "know", title: "The Stopped Clock",
      s: "You glance at a stopped clock that happens to show the right time, and you believe it is three o’clock. It is three o’clock.",
      ask: "Do you know the time?",
      why: "A Gettier-style case, after Bertrand Russell and Edmund Gettier: a true belief reached by luck. Your answer shows whether you think knowledge needs a rational guarantee, a reliable link, a practical standard, or something close to certainty.",
      o: [
        ["No. Knowledge needs reasons that guarantee the truth, and you had none.", "Foundationalism", { know: -0.8 }],
        ["Yes. A true belief that guides you correctly is all knowledge ever needs.", "Pragmatism", { know: 0.5, real: 0.2 }],
        ["No, but a reliable link to the facts, such as a working clock, would have been enough.", "Reliabilism", { know: 0 }],
        ["No, and by that standard hardly anything we believe counts as knowledge either.", "Skepticism", { know: 0.95 }]
      ] },
    { id: "seven", ax: "real", title: "The Number Seven",
      s: "Imagine a universe without a single thinking being. Seven stones lie on a beach.",
      ask: "Is there such a thing as the number seven there?",
      why: "The debate over mathematical objects. Platonists say numbers are discovered, constructivists say mathematics is built, and nominalists and fictionalists deny that numbers exist at all.",
      o: [
        ["Yes. Numbers are real and found, like continents, whether or not anyone counts.", "Mathematical Platonism", { real: -0.9, know: -0.3 }],
        ["Only through the concepts we built. Mathematics is a human tool.", "Constructivism", { real: 0.7 }],
        ["Only in the stones themselves: seven things, not an extra abstract object.", "Aristotelian realism", { real: -0.35 }],
        ["No. Numbers are a useful fiction, and “exists” does not apply to them.", "Fictionalism", { real: 0.9, know: 0.2 }]
      ] },
    { id: "door", ax: "duty", title: "The Visitor at the Door",
      s: "A friend is hiding in your house from someone violent. The pursuer knocks and asks whether your friend is inside.",
      ask: "Do you lie?",
      why: "Immanuel Kant’s “murderer at the door” and Benjamin Constant’s objection. It tests absolute rules against outcomes, with virtue ethicists and rights theorists in between.",
      o: [
        ["Yes. Protecting a life matters more than any rule about honesty.", "Consequentialism", { duty: 0.8 }],
        ["No. I may refuse to answer, but a lie corrupts me and the trust others rely on.", "Kantian duty", { duty: -0.9 }],
        ["Yes, as a good person would, and feel the weight of it. No rule decides this.", "Virtue ethics", { duty: -0.1, good: -0.3 }],
        ["Yes. Honesty is owed to those who deal fairly, and the pursuer gave up that claim.", "Rights and forfeiture", { duty: -0.3, good: -0.2 }]
      ] },
    { id: "progress", ax: "good", title: "Looking Back",
      s: "Almost every past society accepted practices we now think terrible. A visitor from the future might say the same about us.",
      ask: "Were people in the past mistaken, or just different?",
      why: "The argument from moral progress and its rivals. Realists treat progress as discovery, relativists as a change of standards, and others as a way of explaining how moral views shift.",
      o: [
        ["Mistaken. Moral progress is real discovery, like progress in science.", "Moral realism", { good: -0.85 }],
        ["Different. Our standards changed, and “progress” is judged by our current standards.", "Relativism", { good: 0.9, real: 0.3 }],
        ["Mistaken, because we learned more facts about suffering and consequences while our basic values stayed put.", "Naturalist realism", { good: -0.35, know: 0.2 }],
        ["Neither. Moral talk is a tool that evolves, and “mistaken” is a verdict we use to rally others.", "Expressivism", { good: 0.7 }]
      ] },
    { id: "boulder", ax: "mean", title: "The Contented Boulder",
      s: "Sisyphus pushes a boulder up a hill forever. Now suppose the gods rewire him so that he loves the work.",
      ask: "Is his life meaningful?",
      why: "Camus’s Myth of Sisyphus, and Richard Taylor’s twist of a contented Sisyphus. It asks whether meaning needs worthwhile ends, only that someone cares, or an act of revolt.",
      o: [
        ["No. Meaning needs a worthwhile purpose, and love of pointless labor does not supply one.", "Objective meaning", { mean: -0.7, good: -0.3 }],
        ["Yes. If he loves it and it fills his life, that is all meaning could be.", "Subjectivism about meaning", { mean: 0.85 }],
        ["Only if the work connects to something beyond him: other people, a cause, or God.", "Meaning from beyond the self", { mean: -0.4 }],
        ["He must imagine himself happy. Meaning lives in the revolt, not in the contentment.", "Absurdism", { mean: 0.5, will: -0.3 }]
      ] }
  ],

  /* v: [self, mind, will, know, real, duty, good, mean]; null means the school takes no stand */
  schools: [
    { id: "platonism", name: "Platonism", v: [-0.7, -0.7, -0.4, -0.9, -0.8, -0.5, -0.9, -0.8],
      d: "Behind the changing world lie timeless forms, such as Justice, Beauty and Number, that reason can grasp and that make things what they are.",
      who: ["Plato", "Plotinus", "Iris Murdoch"], pro: "It explains why mathematics and morality feel discovered rather than invented.", con: "It never says how minds touch a realm outside space and time." },
    { id: "aristotle", name: "Aristotelian virtue ethics", v: [-0.25, -0.15, -0.3, -0.2, -0.8, 0, -0.5, -0.6],
      d: "Humans have a nature, and the good life is its full exercise through habits of character, practical wisdom and friendship.",
      who: ["Aristotle", "Alasdair MacIntyre", "Philippa Foot", "Martha Nussbaum"], pro: "It roots ethics in a whole life and in character, not in single acts.", con: "“Human nature” is contested, and the theory gives little guidance in a hard case." },
    { id: "stoicism", name: "Stoicism", v: [-0.3, 0.2, 0.5, 0, -0.6, -0.2, -0.6, -0.5],
      d: "Nature is rational and ordered. Wisdom is accepting what is not up to you and perfecting what is: judgment, character and duty.",
      who: ["Epictetus", "Seneca", "Marcus Aurelius"], pro: "A practical discipline for calm under pressure.", con: "Critics say it asks us to suppress emotions that carry real moral information." },
    { id: "kant", name: "Kantian ethics", v: [-0.4, -0.3, -0.3, -0.5, 0.2, -1, -0.9, -0.3],
      d: "Reason alone shows what we owe each other: act only on principles you could will as universal law, and never treat persons merely as means.",
      who: ["Immanuel Kant", "Christine Korsgaard", "Onora O’Neill"], pro: "It gives persons rights that no total can override.", con: "Rigid rules can collide, and can seem to ignore consequences." },
    { id: "utilitarian", name: "Utilitarianism", v: [0.3, 0.6, 0.3, 0.5, -0.4, 1, -0.2, 0.2],
      d: "The right act produces the most wellbeing for everyone affected, counting each being’s interests equally.",
      who: ["Jeremy Bentham", "John Stuart Mill", "Peter Singer", "Henry Sidgwick"], pro: "It is impartial, clear, and responsive to real suffering.", con: "It seems to permit sacrificing individuals, and to demand too much." },
    { id: "humean", name: "Humean sentimentalism", v: [0.8, 0.5, 0.3, 0.9, 0.1, 0.3, 0.6, 0.5],
      d: "Reason is the servant of feeling. We know through habit and experience, the self is a bundle of perceptions, and morality grows from sentiment and custom.",
      who: ["David Hume", "Adam Smith", "Simon Blackburn"], pro: "It is honest about how little pure reason can prove.", con: "It struggles to explain moral progress, or why our feelings deserve trust." },
    { id: "naturalism", name: "Scientific naturalism", v: [0.4, 0.8, 0.5, 0.7, -0.3, 0.4, 0.4, 0.5],
      d: "Philosophy continues science. What exists is what our best theories describe, and minds are what brains do.",
      who: ["W. V. O. Quine", "Daniel Dennett", "Patricia Churchland", "Ruth Millikan"], pro: "It keeps philosophy tied to what can be tested.", con: "It may leave out consciousness, value and meaning." },
    { id: "cartesian", name: "Cartesian dualism", v: [-0.9, -0.9, -0.7, -0.9, -0.6, -0.3, -0.6, -0.7],
      d: "I can doubt everything except that I am thinking. Mind and body are distinct substances, and certainty is built from reason’s clear ideas.",
      who: ["René Descartes", "Nicolas Malebranche", "Gottfried Leibniz"], pro: "It takes the inner life seriously as the one thing we know directly.", con: "It cannot explain how an immaterial mind moves a body." },
    { id: "existentialism", name: "Existentialism", v: [0.3, null, -0.9, 0.1, 0.3, 0, 0.6, 1],
      d: "Existence comes before essence. You are given no nature and no purpose; you create yourself through free, responsible choices.",
      who: ["Jean-Paul Sartre", "Simone de Beauvoir", "Søren Kierkegaard", "Karl Jaspers"], pro: "It puts responsibility and authenticity at the center of life.", con: "Critics say radical freedom ignores how circumstances shape us." },
    { id: "absurdism", name: "Absurdism", v: [null, null, -0.3, 0.6, 0.2, null, 0.4, 0.55],
      d: "We crave meaning and the universe answers with silence. The honest reply is neither despair nor false hope but revolt: live fully anyway.",
      who: ["Albert Camus", "Thomas Nagel (on the absurd)"], pro: "It finds dignity and humor in an indifferent world.", con: "Some say it is a mood rather than an argument." },
    { id: "nihilism", name: "Moral nihilism", v: [0.4, null, 0.6, 0.6, 0.3, 0.2, 1, 0.4],
      d: "There are no objective values, purposes or moral facts. Taken literally, moral language describes nothing.",
      who: ["J. L. Mackie", "Richard Joyce", "Friedrich Nietzsche (as diagnosis)"], pro: "It takes seriously how strange objective value would be.", con: "It is hard to live by, and arguably undermines its own talk of reasons." },
    { id: "buddhism", name: "Buddhist philosophy", v: [1, 0, 0.3, 0.5, 0.7, 0.2, -0.1, 0.2],
      d: "What we call a self is a stream of changing events. Clinging to a fixed “I” causes suffering; insight and compassion release it.",
      who: ["Nāgārjuna", "Vasubandhu", "Dōgen", "Thich Nhat Hanh"], pro: "It pairs a radical view of the self with practices for living.", con: "Critics ask how no-self fits with moral responsibility." },
    { id: "pragmatism", name: "Pragmatism", v: [0.4, 0.5, -0.1, 0.6, 0.7, 0.4, 0.6, 0.8],
      d: "Ideas are tools. A belief is true to the extent that it works in guiding inquiry and life, and meaning and morals are made in practice.",
      who: ["William James", "John Dewey", "C. S. Peirce", "Richard Rorty"], pro: "It is open, experimental and democratic.", con: "Accused of reducing truth to what is useful." },
    { id: "skepticism", name: "Pyrrhonian skepticism", v: [0.3, null, null, 1, 0.4, null, 0.5, 0.3],
      d: "Careful inquiry finds arguments of equal strength on both sides, and the calm response is to suspend judgment.",
      who: ["Pyrrho", "Sextus Empiricus", "Michel de Montaigne"], pro: "It guards against dogmatism.", con: "Can anyone live without beliefs, and is doubt not itself a claim?" },
    { id: "idealism", name: "Idealism", v: [-0.5, -0.8, -0.2, -0.2, 1, -0.3, -0.4, -0.6],
      d: "Reality is fundamentally mental. To be is to be perceived, or to be a moment in the life of mind.",
      who: ["George Berkeley", "G. W. F. Hegel", "F. H. Bradley"], pro: "It dissolves the puzzle of how mind meets matter.", con: "It struggles to explain why experience is so orderly and shared." },
    { id: "contract", name: "Social contract theory", v: [0.3, 0.4, 0.2, 0.4, -0.2, -0.2, 0.3, 0.4],
      d: "Morality is the set of rules free and equal people could agree to live under, and justice is what we would choose together.",
      who: ["Thomas Hobbes", "John Rawls", "T. M. Scanlon"], pro: "It grounds morals in mutual respect without heavy metaphysics.", con: "What about those who cannot bargain, such as animals and future people?" },
    { id: "thomism", name: "Natural law and Thomism", v: [-0.8, -0.6, -0.5, -0.4, -0.9, -0.6, -0.9, -1],
      d: "The world is ordered toward ends set by a creator. Natural law is knowable by reason, and human life finds its meaning in that order.",
      who: ["Thomas Aquinas", "Elizabeth Anscombe", "Edward Feser"], pro: "It offers one unified picture of nature, ethics and meaning.", con: "It depends on contested claims about God and purposes in nature." },
    { id: "illusionism", name: "Illusionism and eliminativism", v: [0.8, 1, 0.7, 0.6, -0.2, 0.4, 0.4, 0.6],
      d: "Much of what we say about inner experience, the self and free choice is a useful story, and a finished science of the brain will replace it.",
      who: ["Paul Churchland", "Keith Frankish", "Thomas Metzinger"], pro: "It refuses to treat a puzzle as a proof of something mysterious.", con: "Critics say it denies the one thing we cannot doubt: that experience occurs." }
  ]
};
