/* Content for the QA Audit Flow walkthrough.
   Edit this file to change wording, gaps, or steps — no changes to app.js needed. */
window.FLOW_DATA = {
  colors: { QA:'#E91C24', TL:'#470063', SH:'#7739D9', AG:'#5A657B' },
  owners: { QA:'QA team', TL:'Team Lead', SH:'TL + Agent', AG:'Agent' },
  secondsPerStop: 15,

  /* id: [title, problem, fix] */
  gaps: {
    G1:['The dispute loop has no exit','Nothing limits how many times one audit can be disputed.','Allow one dispute per audit.'],
    G2:['Dispute outcomes are not defined',"The flow doesn't say whether a score is upheld, changed or voided.",'Close every dispute as Upheld, Adjusted or Voided, with a short rationale.'],
    G3:['No escalation path',"If the TL still disagrees after QA's review, there is nowhere to escalate.",'Escalate to a QA Lead, whose decision is final.'],
    G4:['The agent has no voice','Only the TL decides whether to dispute.',"Collect the agent's input during the TL review."],
    G5:['Every audit leads to coaching','Even a perfect audit goes through a coaching session.','Add a fast path for clean audits: acknowledge and recognize.'],
    G6:['No timelines or SLAs','No step has a deadline, so audits can stay open indefinitely.','Set an SLA for each step.'],
    G7:['Acknowledgment order is unclear','The agent may first see the audit at sign-off, and there is no rule for audits that are never acknowledged.','Share the audit with the agent before coaching, and escalate missing acknowledgments automatically.'],
    G8:['No follow-up','Nobody checks whether the action plan worked.','Add a 30-day checkpoint or a targeted re-audit.'],
    G9:['No feedback to QA','Dispute and coaching results never reach calibration.','Feed the results into QA calibration and the MBR.'],
    G10:['Notation','The decision and the loop back were hard to read in the original drawing.','Use a diamond for decisions and label the loop. This view already does both.']
  },

  nodes: [
    {id:'audit',    x:230,y:110,o:'QA',t:['Audit is conducted','by QA']},
    {id:'email',    x:500,y:110,o:'TL',t:['TL receives an email','with audit details']},
    {id:'review',   x:770,y:110,o:'TL',t:['TL reviews','the case']},
    {id:'decision', x:770,y:290,o:'TL',t:['Case has to','be disputed?'],diamond:true},
    {id:'dispute',  x:500,y:290,o:'QA',t:['Dispute is','analyzed by QA']},
    {id:'coaching', x:770,y:470,o:'SH',t:['TL conducts a coaching','session with the agent']},
    {id:'action',   x:500,y:470,o:'SH',t:['TL & agent agree on','action plan & next steps']},
    {id:'ack',      x:230,y:470,o:'AG',t:['Agent acknowledges','the audit in the system']}
  ],

  edges: {
    start:'M88,110 L128,110', e1:'M332,110 L398,110', e2:'M602,110 L668,110', e3:'M770,148 L770,232',
    yes:'M684,290 L602,290', loop:'M500,252 L500,150', no:'M770,348 L770,430',
    e5:'M668,470 L602,470', e6:'M398,470 L332,470', end:'M230,508 L230,568'
  },

  edgeLabels: [
    {x:643,y:280,t:'YES',c:'#AD050C'},
    {x:796,y:394,t:'NO',c:'#470063'},
    {x:538,y:206,t:'re-review',c:'#5A657B'}
  ],

  /* Gap badges on the diagram are counted from each step's "gaps" list. */
  steps: [
    {ph:'Overview',node:'start',edges:[],title:'What this process is',chips:['QA','TL','AG'],
     what:'This is the quality assurance cycle for agent work. QA audits a handled case and the Team Lead checks the result. Each audit then goes one of two ways: back to QA as a dispute, or on to coaching and an action plan that the agent acknowledges.',
     val:'QA scores, the TL coaches, and the agent acknowledges. Every audit is meant to become a coaching opportunity, not just a score.',gaps:[]},
    {ph:'Main flow',node:'audit',edges:['start'],title:'1 · Audit is conducted by QA',chips:['QA'],
     what:'A QA analyst scores a handled case against the quality criteria. This starts the flow.',
     val:'A consistent, independent view of quality for every audited case.',gaps:['G6']},
    {ph:'Main flow',node:'email',edges:['e1'],title:'2 · TL receives an email with audit details',chips:['TL'],
     what:"The Team Lead is notified by email with the score and QA's findings. This is also where the flow comes back after a dispute.",
     val:'The person who coaches the agent gets the findings right away.',gaps:['G7']},
    {ph:'Main flow',node:'review',edges:['e2'],title:'3 · TL reviews the case',chips:['TL'],
     what:"The TL checks the case against QA's findings and decides whether the score is fair.",
     val:"Someone who knows the team's context checks the score before it reaches the agent.",gaps:['G4']},
    {ph:'Decision',node:'decision',edges:['e3'],title:'4 · Does the case have to be disputed?',chips:['TL'],choice:{yes:'dispute',no:'coaching'},
     what:'The TL decides. YES sends the audit back to QA for analysis. NO moves on to coaching. Choose a path below, or press Next to see YES first.',
     val:'Scores can be challenged before they reach the agent, which supports fair scoring.',gaps:['G4','G5','G10']},
    {ph:'YES path',node:'dispute',edges:['yes','loop'],title:'4a · Dispute is analyzed by QA',chips:['QA'],
     what:'QA re-examines the case and sends the result back to the TL by email (step 2). The TL then reviews it again.',
     val:'Gives QA a way to correct scoring errors and calibrate across reviewers.',gaps:['G1','G2','G3']},
    {ph:'NO path',node:'coaching',edges:['no'],title:'5 · TL conducts a coaching session with the agent',chips:['TL','AG'],
     what:'Once the score is accepted, the TL goes through the findings with the agent, covering what went well and what to improve.',
     val:'The audit finding becomes a one-to-one development conversation.',gaps:['G5']},
    {ph:'NO path',node:'action',edges:['e5'],title:'6 · TL & agent agree on an action plan',chips:['TL','AG'],
     what:'The TL and agent agree on specific next steps the agent will take.',
     val:'Gives a clear, shared commitment instead of feedback that is easily forgotten.',gaps:['G8']},
    {ph:'Close',node:'ack',edges:['e6','end'],endActive:true,title:'7 · Agent acknowledges the audit in the system',chips:['AG'],
     what:'The agent formally acknowledges the audit in the system, which closes the flow.',
     val:'Leaves a record that the audit was reviewed with the agent.',gaps:['G7','G9']},
    {ph:'Summary',node:'all',edges:[],title:'Value delivered',chips:[],summary:'value'},
    {ph:'Summary',node:'all',edges:[],title:'Gaps to close: 10 flags',chips:[],summary:'gaps'}
  ]
};
