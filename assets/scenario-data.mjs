export const scenarios = [
 {
  "id": "new-coke",
  "track": "business",
  "title": "New Coke: Replace the original?",
  "era": "1985 · Real business case",
  "brief": "Your team at Coca-Cola has a new recipe. The market is changing, but taking the old drink off shelves makes it hard to reverse a mistake. What do you do?",
  "evidence": [
   "The company says nearly 200,000 consumers participated in taste tests and preferred the new formula.",
   "A blind sip test measures taste preference. It cannot tell you how customers will react to losing a familiar product."
  ],
  "question": "How would you launch the new formula?",
  "plays": [
   [
    "Replace the original nationally",
    "SPEED",
    "Changing all shelves at once gives you a clear launch, but customers who want the old formula have nowhere to go.",
    "Complaints are mounting. How do you respond?",
    [
     [
      "Bring the original back alongside it",
      "You restore customer choice but now support two products. Track loyal buyers returning separately from sales of the new recipe."
     ],
     [
      "Give the rollout more time",
      "You avoid a fast reversal, but the cost rises if customers are switching brands rather than just complaining. Set a firm cutoff for reconsidering."
     ]
    ]
   ],
   [
    "Run a limited side-by-side launch",
    "REVERSIBILITY",
    "You preserve a fallback and can see repeat purchases, at the cost of a smaller launch and extra inventory.",
    "The new drink gets strong sampling but weak repeat sales. What next?",
    [
     [
      "Expand only if repeat sales improve",
      "You protect the brand from mistaking novelty for demand. Agree the repeat-purchase threshold before expanding."
     ],
     [
      "Expand on strong trial demand",
      "You take advantage of buzz, but novelty can fade. Keep the old formula available and define an exit rule."
     ]
    ]
   ],
   [
    "Keep the original and test the positioning",
    "EVIDENCE",
    "You separate the recipe question from the brand question, though the extra research delays a launch.",
    "What evidence would you collect next?",
    [
     [
      "Watch what people buy when both are available",
      "Observed repeat choices test behaviour under real constraints rather than a one-off preference in a test."
     ],
     [
      "Ask customers which label they prefer",
      "You learn something about positioning, but an opinion about a label is not evidence of repeat purchase."
     ]
    ]
   ]
  ],
  "result": "Coca-Cola replaced its original formula in April 1985. After consumer backlash, the original returned as Coca-Cola Classic on 11 July, 79 days later.",
  "lesson": "Test whether customers want the change and what they stand to lose. Those are different questions.",
  "source": "https://www.coca-colacompany.com/about-us/history/new-coke-the-most-memorable-marketing-blunder-ever"
 },
 {
  "id": "qwikster",
  "track": "business",
  "title": "Netflix: One website or two?",
  "era": "2011 · Real business case",
  "brief": "Netflix has separated DVD and streaming subscriptions. The next choice is whether to split the DVD service into a separate brand and website. Some customers use both.",
  "evidence": [
   "Netflix introduced separate DVD and streaming plans before announcing the proposed Qwikster website.",
   "A pricing change and a website split are separate decisions. Customers can react differently to each one."
  ],
  "question": "What would you do with the customer experience?",
  "plays": [
   [
    "Launch the two websites",
    "SPEED",
    "Separate teams get clear ownership, but customers who use both services have another website to manage.",
    "Support alerts you to customer confusion before launch. What's your next move?",
    [
     [
      "Pause the split and test one login",
      "You keep separate operating teams while testing a simpler customer journey. That makes the split easier to reverse."
     ],
     [
      "Launch and explain the new flow",
      "Good instructions may help, but they won't remove the extra work for customers. Measure support demand against a stop rule."
     ]
    ]
   ],
   [
    "Keep one website with separate plans",
    "CONTINUITY",
    "You avoid an extra customer login while keeping two plans, but one website must reliably support both.",
    "Complaints about the price change continue. How would you separate the signals?",
    [
     [
      "Compare changes by subscription group",
      "Segmenting by prior plan can help distinguish complaints about pricing from usability. Don't infer causation from a single aggregate figure."
     ],
     [
      "Use total sign-ups as the sole measure",
      "Easy to track, but the aggregate can hide churn among customers who used both services."
     ]
    ]
   ],
   [
    "Pilot the split before committing",
    "EVIDENCE",
    "A small pilot might expose friction before a wider rollout. You have to choose who tests it and what success looks like.",
    "Which pilot design gives the most relevant information?",
    [
     [
      "Include subscribers who use both services",
      "That group experiences the full switching cost. Measure support requests and task completion as well as intent to stay."
     ],
     [
      "Include only streaming subscribers",
      "This may show whether streaming still works, but it excludes people most affected by the split."
     ]
    ]
   ]
  ],
  "result": "Netflix announced that DVD-by-mail would move to Qwikster, then dropped the website split in October 2011. DVD and streaming subscription plans remained separate.",
  "lesson": "A separate operating model does not have to mean an extra step for the customer.",
  "source": "https://www.sec.gov/Archives/edgar/data/1065280/000119312511297992/d253810d10qa.htm"
 },
 {
  "id": "buy-or-test",
  "track": "decisions",
  "title": "Buy the kit or run a trial?",
  "era": "Fictional scenario · Reversibility",
  "brief": "You can buy a new podcast kit for R6,000, rent it for a weekend for R500, or wait. You have a recording booked, but you don't yet know if the kit fits your workflow.",
  "evidence": [
   "The buy offer is non-refundable. Rental costs less upfront, but it is not free.",
   "You can still record with your current gear. The biggest unknown is how much setup and editing time the new kit will actually save."
  ],
  "question": "What do you do first?",
  "plays": [
   [
    "Buy now to secure the kit",
    "SPEED",
    "You avoid rental coordination but are now tied to the equipment. Your first recording takes longer while you learn the setup.",
    "What do you change after the slow session?",
    [
     [
      "Set up a short, timed practice run",
      "This isolates learning from the live recording. Repeat one setup so you can measure whether the delay shrinks."
     ],
     [
      "Buy extra gear to speed up",
      "That might fix a specific bottleneck, but first identify which step is slow so you don't add cost and complexity."
     ]
    ]
   ],
   [
    "Rent for one realistic recording",
    "REVERSIBILITY",
    "You learn without the full commitment. A good test still depends on matching your normal recording conditions.",
    "The sound improves, but setup takes longer. What counts as success?",
    [
     [
      "Compare time and audio with your current setup",
      "Using a baseline lets you decide whether the quality improvement is worth the extra effort."
     ],
     [
      "Judge by sound quality alone",
      "That fits if audio is the only priority. If time was also part of the decision, you're ignoring a real cost."
     ]
    ]
   ],
   [
    "Keep your current gear this time",
    "CONTINUITY",
    "You keep recording with a workflow you know. The downside is delaying firsthand evidence about the kit.",
    "How do you stop the decision from drifting?",
    [
     [
      "Schedule a low-stakes trial date",
      "You preserve this recording and still collect evidence before revisiting the purchase."
     ],
     [
      "Wait until the next sale",
      "You may get a lower price, but you still won't know whether the kit improves your workflow."
     ]
    ]
   ]
  ],
  "lesson": "Pick the cheapest test that resolves your biggest uncertainty. A lower price doesn't make the wrong tool a better fit."
 },
 {
  "id": "project-deadline",
  "track": "decisions",
  "title": "The deadline moved up",
  "era": "Fictional scenario · Trade-offs",
  "brief": "A client wants a presentation on Friday instead of Tuesday. You can deliver the main analysis by Friday, but only by reducing scope or asking for help. The full package was promised for Tuesday.",
  "evidence": [
   "The client needs to make a decision Monday. They haven't said which slides they actually need before then.",
   "If you split work with a colleague, you reduce production time but still need a review step."
  ],
  "question": "How do you respond?",
  "plays": [
   [
    "Agree to send the full package Friday",
    "SPEED",
    "Your answer is quick, but you have committed before checking capacity. A late data issue threatens quality.",
    "What do you tell the client now?",
    [
     [
      "Flag the risk and offer a reviewed core deck",
      "An early reset restores a clear choice. Keep the gap specific and agree the remainder in writing."
     ],
     [
      "Stay quiet and hope to catch up",
      "You preserve the promise momentarily but leave the client no time to plan if you miss it."
     ]
    ]
   ],
   [
    "Ask what decision Friday's material must support",
    "EVIDENCE",
    "You learn which analysis is essential and which slides can wait. The negotiation costs a short conversation.",
    "They only need a recommendation and evidence for Monday. What do you send?",
    [
     [
      "Send a concise core deck and confirm delivery of the rest",
      "You match the immediate decision while protecting the original commitment for the remainder."
     ],
     [
      "Treat the rest as cancelled",
      "You remove work, but changing the agreed scope requires an explicit agreement. Don't assume a split delivery cancels the rest."
     ]
    ]
   ],
   [
    "Ask a colleague to split the work",
    "CAPACITY",
    "You gain capacity but introduce coordination and review work. Your colleague can do the charts but hasn't seen the brief.",
    "How do you protect quality?",
    [
     [
      "Agree owners, common inputs and a review time",
      "Standard inputs and a review checkpoint reduce inconsistencies without requiring both of you to redo every slide."
     ],
     [
      "Merge files just before sending",
      "That saves coordination now, but incompatible assumptions may surface when there is no time left to fix them."
     ]
    ]
   ]
  ],
  "lesson": "Clarify the decision the deadline serves. Speed, scope and quality can then be negotiated rather than guessed."
 }
];

