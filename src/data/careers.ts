/** Career DNA is an exploratory interest assessment, not a psychometric test. */
export const stages = [
  {id:"school",label:"School learner / under 18",detail:"Explore what you might enjoy in tech"},
  {id:"student",label:"University student or recent graduate (18+)",detail:"Find a direction for internships and first jobs"},
  {id:"switcher",label:"Changing careers (18+)",detail:"Find a path that uses your existing strengths"},
  {id:"professional",label:"Working professional (18+)",detail:"Add digital skills to your current career"},
  {id:"tech",label:"Already working in tech (18+)",detail:"Find your next specialisation or adjacent role"},
] as const;
export type Stage = typeof stages[number]["id"];
export const experience = [
  {id:"new",label:"Starting from scratch",detail:"I have never worked on a tech project"},
  {id:"tried",label:"Some exposure",detail:"I have tried tutorials, tools or small projects"},
  {id:"practical",label:"Hands-on experience",detail:"I have built, supported or delivered real projects"},
] as const;
export type Experience = typeof experience[number]["id"];
export const goals = [
  {id:"explore",label:"Explore and find what I enjoy"},
  {id:"job",label:"Prepare for an internship or first tech role"},
  {id:"switch",label:"Transition into a new role"},
  {id:"grow",label:"Grow in my current work or specialise"},
  {id:"build",label:"Build a product, freelance or start a business"},
] as const;
export const timeOptions = [
  {id:"light",label:"1–3 hours a week"},
  {id:"steady",label:"4–7 hours a week"},
  {id:"intensive",label:"8+ hours a week"},
] as const;

type Family = {id:string; name:string; icon:string; interest:string; outcome:string; intro:string; project:string;};
export const families: Family[] = [
  {id:"software",name:"Software & web development",icon:"💻",interest:"Build websites, apps or tools using code",outcome:"Make a digital product work reliably",intro:"Create applications that solve real problems.",project:"Build a simple task tracker"},
  {id:"design",name:"Product design & UX",icon:"🎨",interest:"Design interfaces and understand how people use products",outcome:"Make a confusing experience easier for someone",intro:"Make technology intuitive, accessible and useful.",project:"Redesign a confusing sign-up screen"},
  {id:"data",name:"Data & analytics",icon:"📊",interest:"Find patterns, clean data and answer questions",outcome:"Turn messy information into a clear decision",intro:"Use data to explain what happened and what might happen next.",project:"Analyse a sample dataset and present findings"},
  {id:"ai",name:"AI, machine learning & automation",icon:"🤖",interest:"Teach computers to recognise patterns or automate repetitive work",outcome:"Create an intelligent workflow and test its results",intro:"Build and evaluate useful intelligent systems.",project:"Build a small AI-assisted workflow using synthetic data"},
  {id:"security",name:"Cybersecurity & privacy",icon:"🛡️",interest:"Protect systems, accounts and information",outcome:"Spot a security weakness and make a system safer",intro:"Defend technology and manage digital risk.",project:"Create a security checklist for a fictional organisation"},
  {id:"cloud",name:"Cloud, DevOps & infrastructure",icon:"☁️",interest:"Deploy applications and keep systems running smoothly",outcome:"Keep a service available when many people use it",intro:"Operate reliable platforms and automate delivery.",project:"Deploy a practice application and document how to recover it"},
  {id:"it",name:"IT, networking & support",icon:"🔧",interest:"Fix devices, networks and everyday technology problems",outcome:"Get someone's device or connection working again",intro:"Make the technology people depend on work well.",project:"Build a support troubleshooting guide"},
  {id:"product",name:"Product, projects & delivery",icon:"🧭",interest:"Decide what to build and organise teams to deliver it",outcome:"Turn an idea into a clear plan and successful release",intro:"Guide product decisions and coordinate delivery.",project:"Write a short product brief and delivery plan"},
  {id:"business",name:"Business systems & digital transformation",icon:"⚙️",interest:"Improve business processes and connect technology to operations",outcome:"Remove time-wasting steps from an organisation's workflow",intro:"Make technology fit real organisational needs.",project:"Map a fictional company's workflow and propose improvements"},
  {id:"quality",name:"Quality assurance & accessibility",icon:"🧪",interest:"Find bugs, test edge cases and improve accessibility",outcome:"Prevent a defect from reaching users",intro:"Help teams release dependable, inclusive products.",project:"Test a sample web app and report bugs"},
  {id:"hardware",name:"Hardware, robotics & embedded systems",icon:"🔌",interest:"Make physical devices, sensors or robots do something",outcome:"Connect hardware and software to solve a physical problem",intro:"Build technology that interacts with the physical world.",project:"Simulate a temperature sensor and alert"},
  {id:"creative",name:"Games, immersive media & creative technology",icon:"🎮",interest:"Create games, interactive stories or virtual experiences",outcome:"Make an interactive experience fun and engaging",intro:"Combine technical and creative skills to build immersive experiences.",project:"Prototype a simple interactive game"},
  {id:"enablement",name:"Tech communication, growth & customer solutions",icon:"💬",interest:"Explain, teach or help people adopt technology",outcome:"Help customers understand and succeed with a technical product",intro:"Connect useful technology with the people who need it.",project:"Create an interactive product tutorial"},
];

export type Role = {id:string;family:string;name:string;description:string;task:string;challenge:string;skills:string[];project:string;course?:string;quest?:string;};
const familyQuests:Record<string,string>={software:"se",design:"ux",data:"data",ai:"ai",security:"security",cloud:"cloud",it:"it",product:"pm",business:"business",quality:"quality",hardware:"hardware",creative:"creative",enablement:"enablement"};
function role(family:string,id:string,name:string,description:string,task:string,challenge:string,skills:string,project:string,course?:string,quest?:string):Role {
  return {family,id,name,description,task,challenge,skills:skills.split(", "),project,course,quest:quest||familyQuests[family]};
}
export const roles:Role[] = [
  role("software","frontend","Frontend Developer","Build the parts of websites that people see and interact with.","Make a page look good and respond to clicks","Make a website work across phones and computers","HTML, CSS, JavaScript, accessibility","Build a responsive portfolio page","upgrade-frontend-development","se"),
  role("software","backend","Backend Developer","Build the services, databases and logic behind applications.","Make an app store and retrieve information","Design an API that handles errors and permissions correctly","Programming, APIs, SQL, authentication","Build a simple notes API","upgrade-backend-development","se"),
  role("software","fullstack","Full-stack Developer","Connect user interfaces, services and databases into complete web apps.","Build an entire app from screen to stored data","Connect a working interface to its service and database","Frontend, backend, databases, Git","Create a small booking app","upgrade-frontend-development","se"),
  role("software","mobile","Mobile App Developer","Create apps for phones and tablets.","Create a useful phone app","Make an app work offline and respond smoothly","Mobile UI, Kotlin or Swift or cross-platform tools, APIs","Prototype a personal reminder app"),
  role("software","software-engineer","Software Engineer","Design and maintain reliable software systems, beyond any single platform.","Break a large coding problem into small reusable parts","Choose a maintainable design and test its behaviour","Programming, algorithms, testing, system design","Build and test a small library", "upgrade-backend-development","se"),
  role("design","ui","UI Designer","Design visually clear interfaces and consistent components.","Choose colours, typography and page layouts","Create a coherent set of reusable design components","Visual design, typography, design systems, accessibility","Design a mobile interface kit","upgrade-ui-ux-design","ux"),
  role("design","ux","UX Designer","Investigate how people use products and design better workflows.","Sketch a simpler way to complete an everyday task","Prototype and test a redesigned user journey","Interaction design, user journeys, prototyping, usability","Redesign a checkout flow","upgrade-ui-ux-design","ux"),
  role("design","product-designer","Product Designer","Combine visual design, usability and product thinking.","Take an app idea from rough sketch to usable prototype","Balance user needs, business goals and design constraints","UX, UI, product thinking, prototyping","Design an end-to-end event booking experience","upgrade-ui-ux-design","ux"),
  role("design","ux-researcher","UX Researcher","Study how real people behave and what problems they need solved.","Watch someone try an interface and ask what confused them","Plan a research study and turn findings into recommendations","Interviews, usability testing, research synthesis, ethics","Conduct a small consent-based usability test with adults","upgrade-ui-ux-design","ux"),
  role("design","interaction","Interaction Designer","Design meaningful interactions and behaviours within interfaces.","Plan how an app reacts when a person taps or swipes","Design states, transitions and error recovery","Interaction patterns, prototyping, accessibility, motion","Prototype a multi-step form","upgrade-ui-ux-design","ux"),
  role("data","data-analyst","Data Analyst","Use data to answer specific operational or business questions.","Investigate why a number increased or decreased","Clean a dataset, query it and explain the result","Spreadsheets, SQL, visualisation, statistics","Analyse a sample sales dataset","upgrade-data-analytics"),
  role("data","bi","Business Intelligence Analyst","Build reports and dashboards that help teams monitor performance.","Turn several numbers into a dashboard","Define reliable metrics and create a repeatable report","SQL, dashboards, data modelling, business metrics","Create a KPI dashboard with fictional data","upgrade-data-analytics"),
  role("data","data-engineer","Data Engineer","Build pipelines that collect and deliver trustworthy data.","Move information from multiple places into one clean table","Make a data pipeline handle missing and duplicate records","SQL, Python, data pipelines, warehouses","Build a small CSV-to-database pipeline"),
  role("data","data-scientist","Data Scientist","Use statistical thinking and models to investigate complex questions.","Test a prediction using past examples","Compare models using appropriate evaluation and uncertainty","Python, statistics, experimentation, machine learning","Compare two simple predictions on an open dataset"),
  role("data","analytics-engineer","Analytics Engineer","Transform raw data into reliable, documented models for analysis.","Organise messy records into useful tables","Define reusable, tested data models for reporting","SQL, version control, data modelling, testing","Model an example online-store dataset"),
  role("ai","ml-engineer","Machine Learning Engineer","Develop, evaluate and deploy machine learning models.","Train a small model to recognise categories","Evaluate model errors and prepare an inference service","Python, ML fundamentals, evaluation, deployment","Create a classifier using a public learning dataset"),
  role("ai","ai-engineer","AI Application Engineer","Build applications that use AI models responsibly.","Build a tool that generates or summarises useful information","Ground responses in trusted data, evaluate quality and handle failure","Programming, model APIs, retrieval, evaluation","Create a document question-answering prototype with sample data"),
  role("ai","automation","AI & Workflow Automation Specialist","Connect tools to reduce repetitive work with sensible human checks.","Automate a repetitive task between apps","Design a workflow with validation, retries and human review","Workflow tools, APIs, process mapping, evaluation","Automate classification and review of synthetic support tickets","upgrade-ai-tools-and-automation"),
  role("ai","mlops","MLOps Engineer","Maintain the pipelines and infrastructure used to run ML systems.","Keep a model up to date when new information arrives","Monitor model quality and automate reproducible releases","ML workflows, cloud, monitoring, CI/CD","Document a repeatable model deployment pipeline"),
  role("ai","ai-evaluation","AI Evaluation Specialist","Test AI outputs for quality, reliability and unintended behaviour.","Compare AI answers against examples and spot errors","Design an evaluation set and investigate inconsistent responses","Evaluation design, data quality, critical thinking, AI literacy","Create a rubric and test an AI assistant","upgrade-ai-tools-and-automation"),
  role("security","soc","Security Operations Analyst","Monitor systems for suspicious behaviour and investigate alerts.","Spot unusual account or system activity","Triage a practice alert and document evidence","Security fundamentals, logs, incident response, networking","Investigate a fictional security alert in a training lab","upgrade-cybersecurity"),
  role("security","security-engineer","Security Engineer","Build security controls into systems and applications.","Design safer logins and permissions","Review a fictional app's security controls and improve them","Access control, application security, cloud security, threat modelling","Create a threat model for a practice app","upgrade-cybersecurity"),
  role("security","grc","Governance, Risk & Compliance Analyst","Help organisations manage information security risks and policies.","Check whether a company follows safe data-handling practices","Map risks and controls and communicate priorities","Risk assessment, documentation, privacy, governance","Build a risk register for a fictional small business","upgrade-cybersecurity"),
  role("security","incident","Incident Response Analyst","Investigate security incidents and help recover affected services.","Work out what happened after a suspicious event","Use a fictional incident timeline to recommend recovery and lessons","Log analysis, incident handling, evidence management, communication","Write a response plan for a practice incident","upgrade-cybersecurity"),
  role("security","privacy","Privacy Engineer","Design systems that protect personal information and respect choices.","Work out which personal information an app really needs","Review a data flow and minimise unnecessary collection","Data minimisation, secure design, privacy controls, documentation","Map a fictional app's data flows","upgrade-cybersecurity"),
  role("cloud","cloud-engineer","Cloud Engineer","Design and maintain cloud-based infrastructure.","Put a small app online and keep it reachable","Choose resources and permissions for a resilient service","Linux, networking, cloud fundamentals, infrastructure as code","Deploy an app on a learning environment"),
  role("cloud","devops","DevOps Engineer","Automate software delivery and improve collaboration between development and operations.","Automate the steps to release an application","Create a repeatable build, test and deployment pipeline","Git, CI/CD, containers, scripting","Create a CI pipeline for a sample app"),
  role("cloud","sre","Site Reliability Engineer","Use engineering and monitoring to keep services dependable.","Find out why a website stopped working","Define reliability goals and improve recovery from failure","Observability, distributed systems, incident response, automation","Create uptime checks and a recovery runbook"),
  role("cloud","platform","Platform Engineer","Build reusable tools and platforms for other engineers.","Make a setup process easier for a development team","Create a self-service development environment with sensible defaults","Containers, developer tooling, IaC, cloud","Package a local developer starter environment"),
  role("cloud","cloud-architect","Cloud Solutions Architect","Plan cloud systems that meet business, reliability and security needs.","Sketch how connected services should work together","Evaluate trade-offs between cost, availability and complexity","System architecture, networking, cloud services, communication","Draw a deployment architecture and explain trade-offs"),
  role("it","it-support","IT Support Specialist","Help people solve everyday device and software problems.","Explain why a device or application is not working","Troubleshoot a support ticket and document the fix","Troubleshooting, operating systems, customer communication","Write a troubleshooting guide for common device issues"),
  role("it","network","Network Engineer","Design and operate reliable connections between systems.","Understand why devices cannot connect to the internet","Design a small network and troubleshoot connectivity in a simulator","Networking, routing, switching, troubleshooting","Build a small-office network in a simulator"),
  role("it","sysadmin","Systems Administrator","Maintain operating systems, users and shared services.","Set up computers and manage who can use them","Plan system updates, backups and account permissions","Linux or Windows, administration, backups, scripting","Set up a virtual lab and backup plan"),
  role("it","database-admin","Database Administrator","Keep databases reliable, secure and recoverable.","Organise and protect stored information","Plan a backup, recovery and performance check","SQL, database administration, backups, access control","Practice restoring a sample database"),
  role("product","pm","Product Manager","Identify valuable problems, prioritise features and guide product outcomes.","Choose the most useful feature to build first","Prioritise a roadmap using user evidence and constraints","Product discovery, prioritisation, metrics, communication","Write a first-release brief and success metrics","upgrade-product-management","pm"),
  role("product","project-manager","Technology Project Manager","Coordinate scope, time, budgets and stakeholders to deliver projects.","Organise the steps and people needed to finish a project","Plan dependencies and manage a delivery risk","Planning, stakeholder management, estimation, risk","Create a project plan and risk register","upskills-project-management"),
  role("product","scrum","Agile Delivery / Scrum Facilitator","Help teams improve how they plan and deliver work.","Help a team agree on what to do next","Facilitate a retrospective and remove a delivery blocker","Agile practices, facilitation, communication, metrics","Run a practice sprint retrospective","upskills-project-management"),
  role("product","product-ops","Product Operations Specialist","Improve the processes, tools and insights that support product teams.","Organise feedback and keep product information clear","Create a repeatable system for intake and tracking","Process design, product analytics, documentation, collaboration","Build a feedback intake workflow","upskills-product-management"),
  role("business","business-analyst","Business Analyst","Translate business problems into clear requirements and solutions.","Ask what people need a business tool to do","Map requirements, constraints and acceptance criteria","Process mapping, requirements, stakeholder interviews, analysis","Write requirements for a fictional inventory system","upskills-business-analysis"),
  role("business","erp","ERP / CRM Consultant","Configure business platforms so teams can manage sales, finance and operations.","Design a simple system for tracking customers or stock","Map a business process into a configurable platform","Business processes, platform configuration, data, change management","Prototype a customer management workflow","upskills-business-analysis"),
  role("business","systems-analyst","Systems Analyst","Investigate how information systems interact and recommend improvements.","Work out how different digital tools should share information","Analyse a workflow and specify integrations and requirements","Systems thinking, documentation, process modelling, APIs","Map an example integration between two systems","upskills-business-analysis"),
  role("business","digital-transformation","Digital Transformation Specialist","Help organisations adopt useful technology and manage change.","Find a manual process that could be simplified","Evaluate adoption barriers and design a rollout plan","Change management, process improvement, technology strategy, communication","Create an adoption plan for a fictional business","upskills-business-analysis"),
  role("quality","qa","QA Analyst","Design and execute tests to find defects before release.","Try different ways to break a feature safely","Create a test plan with edge cases and useful bug reports","Test design, bug reporting, analytical thinking, collaboration","Test a practice booking form","upgrade-software-testing"),
  role("quality","test-automation","Test Automation Engineer","Build automated checks that detect software regressions.","Write code that checks whether a feature still works","Create reliable tests that run during a build","Programming, test frameworks, CI, debugging","Automate checks for a sample web form","upgrade-software-testing"),
  role("quality","performance","Performance Test Engineer","Assess speed, stability and capacity under realistic workloads.","See how an app behaves when many people use it","Measure response times and find performance bottlenecks","Performance testing, metrics, scripting, analysis","Measure latency of a local practice service","upgrade-software-testing"),
  role("quality","accessibility","Digital Accessibility Specialist","Evaluate interfaces so they work for people with diverse access needs.","Check that a website can be used without a mouse","Test keyboard navigation and accessible labels and document fixes","Accessibility standards, assistive technology, UX testing","Audit a practice page for keyboard and screen-reader issues","upgrade-software-testing"),
  role("hardware","embedded","Embedded Systems Engineer","Write software that runs inside purpose-built physical devices.","Make a small electronic device respond to a sensor","Program a virtual microcontroller with timing and resource constraints","C or C++, electronics, microcontrollers, debugging","Build a sensor and warning-light circuit in a simulator"),
  role("hardware","robotics","Robotics Engineer","Build and control systems that sense and act in the physical world.","Make a robot follow a path or complete a task","Combine sensor feedback and control logic in a simulator","Programming, control systems, mechanics, sensors","Simulate a line-following robot"),
  role("hardware","iot","IoT Solutions Developer","Connect sensors and devices to useful software services.","Make a device send useful measurements","Design a device-to-cloud data flow with safe permissions","Embedded basics, networking, APIs, device security","Simulate a sensor dashboard"),
  role("hardware","hardware-engineer","Hardware Engineer","Design and test electronic circuits and computer components.","Figure out how electronic components work together","Design and test a small circuit against requirements","Electronics, circuit design, measurement, troubleshooting","Simulate a basic electronic circuit"),
  role("creative","game-dev","Game Developer","Implement game mechanics, interactions and playable systems.","Make a small game respond to player choices","Build and test a playable game loop","Programming, game engines, game mathematics, debugging","Create a simple puzzle game","upgrade-frontend-development","se"),
  role("creative","game-design","Game Designer","Design game rules, levels and player experiences.","Invent a game's rules and make it enjoyable","Prototype mechanics and improve them from playtesting","Game mechanics, storytelling, prototyping, playtesting","Create a paper or digital game prototype"),
  role("creative","xr","AR/VR Developer","Build interactive augmented and virtual reality experiences.","Create a scene people can explore in 3D","Design an immersive interaction with comfort in mind","3D tools, programming, interaction design, spatial computing","Build a small interactive 3D scene"),
  role("creative","technical-artist","Technical Artist","Bridge art and programming to make digital assets work in real-time experiences.","Make a visual effect or animation work in a game","Optimise an asset while preserving its look","3D art, shaders, scripting, optimisation","Create a small real-time material or animation"),
  role("enablement","tech-writer","Technical Writer","Explain complex software and systems through useful documentation.","Write clear steps so someone can use an unfamiliar tool","Create and test a tutorial or API documentation","Writing, information architecture, technical literacy, editing","Write a beginner guide for an example app"),
  role("enablement","devrel","Developer Advocate","Teach and represent developer communities around technical products.","Show other learners how to build something","Create a short workshop and collect useful developer feedback","Communication, coding, teaching, community building","Create a practical tutorial and walkthrough"),
  role("enablement","solutions","Solutions Engineer","Understand customer requirements and demonstrate suitable technical solutions.","Explain which technology would solve a customer's problem","Prepare a tailored product walkthrough and clarify integration requirements","Technical discovery, presentation, APIs, solution design","Prepare a walkthrough for a fictional customer"),
  role("enablement","customer-success","Technical Customer Success Specialist","Help customers adopt products and solve technical adoption challenges.","Help someone learn a new product and succeed with it","Create an onboarding plan and identify adoption blockers","Product knowledge, troubleshooting, communication, adoption metrics","Create an onboarding guide for a sample product"),
  role("enablement","growth","Growth / Digital Marketing Technologist","Use digital tools and experiments to reach and retain users.","Test what makes people discover or return to a product","Design an experiment with meaningful conversion measures","Marketing analytics, experimentation, content, attribution","Plan a small landing-page experiment"),
];

export type Answer = {id:string; choices:string[]};
type Option = {id:string;label:string;detail?:string};
export type Question = {id:string; title:string; detail?:string; options:Option[]; max:number; phase:string;};
const question=(id:string,title:string,options:Option[],phase:string,max=1,detail?:string):Question=>({id,title,options,phase,max,detail});
const stageText:Record<Stage,{experience:string,context:string,interest:string,outcome:string}> = {
  school:{experience:"Have you tried any coding, design, digital tools or building activities yet?",context:"Imagine your school is running a technology club.",interest:"Which club projects would you most like to try?",outcome:"Your club has finished a project. What would make you proudest?"},
  student:{experience:"How much practical tech experience have you gained through classes, tutorials, clubs or internships?",context:"Imagine your university is running a digital innovation challenge.",interest:"Which project contributions would you volunteer for?",outcome:"You're preparing a portfolio for internships. Which result would you most want to show?"},
  switcher:{experience:"What is your hands-on experience with technology outside your current career?",context:"Imagine you're redesigning a process from your previous industry.",interest:"Which technical responsibilities would you be most interested in learning?",outcome:"If you took a role in tech tomorrow, which kind of achievement would feel most meaningful?"},
  professional:{experience:"How often have you built, configured or improved digital tools in your current work?",context:"Imagine your team has a problem it wants to solve with technology.",interest:"Which activities would you most want to take responsibility for at work?",outcome:"Which outcome would you find most satisfying to deliver for your organisation?"},
  tech:{experience:"How much independently delivered technical or product work have you completed?",context:"Imagine you are choosing a specialisation for your next technical role.",interest:"Which areas of responsibility would you most like to deepen or move towards?",outcome:"Which outcome would you most want to be accountable for in your next role?"},
};
const choose=(answers:Answer[],id:string)=>answers.find(a=>a.id===id)?.choices??[];
const getStage=(answers:Answer[])=>choose(answers,"stage")[0] as Stage|undefined;
const unsure={id:"unsure",label:"Not sure yet",detail:"I want to keep exploring"};
const stageGoals:Record<Stage,string[]> = {
  school:["explore","build"],student:["explore","job","build","grow"],switcher:["explore","job","switch","build"],professional:["explore","switch","grow","build"],tech:["explore","switch","grow","build"],
};
/** All families are visible during broad discovery; follow-ups are selected from actual answers. */
export function familySignals(answers:Answer[]) {
  const scores:Record<string,number>={};
  for(const f of families) scores[f.id]=0;
  for (const id of ["interests","outcomes"]) for(const value of choose(answers,id)) if(value in scores) scores[value]+=id==="interests"?3:2;
  return families.filter(f=>scores[f.id]>0).map(f=>({...f,score:scores[f.id]})).sort((a,b)=>b.score-a.score);
}
export function branchFamilies(answers:Answer[]) {
  // The selected options define interest, not aptitude. Explore up to three families.
  return familySignals(answers).slice(0,3);
}
export function questionPlan(answers:Answer[]):Question[] {
  const stage=getStage(answers);
  const plan=[question("stage","Where are you in your journey?",[...stages],"About you",1,"Choose the option that best describes you. No name or personal information is needed.")];
  if(!stage || !stageText[stage]) return plan;
  const context=stageText[stage];
  plan.push(question("experience",context.experience,[...experience],"About you"));
  plan.push(question("goal","What would you most like to achieve?",goals.filter(g=>stageGoals[stage].includes(g.id)),"About you"));
  plan.push(question("time","How much time could you realistically set aside to learn?",[...timeOptions],"About you",1,"This helps shape your learning plan, not your career ranking."));
  plan.push(question("interests",context.interest,families.map(f=>({id:f.id,label:f.name,detail:f.interest})).concat([unsure]),"Discover your interests",3,"Select up to three — or choose Not sure yet."));
  plan.push(question("outcomes",context.outcome,families.map(f=>({id:f.id,label:f.outcome,detail:f.name})).concat([unsure]),"Discover your interests",2,context.context+" Choose up to two."));
  if(!choose(answers,"outcomes").length) return plan;
  const branches=branchFamilies(answers);
  const advanced = choose(answers,"experience")[0]==="practical" && stage!=="school";
  for(const family of branches) {
    const candidates=roles.filter(r=>r.family===family.id);
    plan.push(question("task:"+family.id,
      advanced?`In ${family.name}, which responsibility would you most like to own?`:
      stage==="school"?`If you could try one activity in ${family.name}, what would it be?`:
      `Within ${family.name}, which activity would you choose to work on?`,
      candidates.map(r=>({id:r.id,label:advanced?r.challenge:r.task})).concat([{id:"unsure",label:"I'm not sure which activity yet"}]),"Explore specific roles",2,"These are real role activities. Choose up to two that interest you."));
    plan.push(question("deliver:"+family.id,
      advanced?`Which portfolio deliverable would you most like to demonstrate in ${family.name}?`:
      stage==="school"?`Which small project would you most enjoy making first?`:
      `If you spent a few weeks learning ${family.name}, which project would you choose?`,
      candidates.map(r=>({id:r.id,label:r.project})).concat([{id:"unsure",label:"I'd like to explore more before deciding"}]),"Explore specific roles",1));
  }
  return plan;
}
export function nextQuestion(answers:Answer[]) { return questionPlan(answers).find(q=>!choose(answers,q.id).length); }
export function validAnswer(q:Question,a:Answer) {
  return a.id===q.id && Array.isArray(a.choices) && a.choices.length>0 && a.choices.length<=q.max &&
    new Set(a.choices).size===a.choices.length && a.choices.every(id=>q.options.some(o=>o.id===id)) &&
    (!a.choices.includes("unsure")||a.choices.length===1);
}
/** Validate from the beginning rather than trusting client-provided scoring or branches. */
export function validateAnswers(input:unknown):Answer[]|null {
  if(!Array.isArray(input) || input.length>12) return null;
  const accepted:Answer[]=[];
  for(const entry of input){
    if(!entry||typeof entry!=="object"||typeof entry.id!=="string")return null;
    const q=nextQuestion(accepted);
    if(!q||!validAnswer(q,entry))return null;
    accepted.push({id:q.id,choices:[...entry.choices]});
  }
  return nextQuestion(accepted)?null:accepted;
}
export function analyse(answers:Answer[]) {
  const stage=getStage(answers)??"student";
  const exp=choose(answers,"experience")[0] as Experience|undefined;
  const goal=choose(answers,"goal")[0];
  const time=choose(answers,"time")[0];
  const ranked=familySignals(answers);
  const roleSignals=roles.map(r=>{
    const task=choose(answers,"task:"+r.family).includes(r.id);
    const project=choose(answers,"deliver:"+r.family).includes(r.id);
    return {role:r,task,project,score:(task?3:0)+(project?4:0),familyScore:ranked.find(f=>f.id===r.family)?.score??0};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||b.familyScore-a.familyScore||a.role.name.localeCompare(b.role.name));
  const recommendations=roleSignals.slice(0,5);
  const chosenFamilies=branchFamilies(answers);
  const alternatives=chosenFamilies.flatMap(f=>roles.filter(r=>r.family===f.id&&!recommendations.some(m=>m.role.id===r.id)));
  return {stage,exp,goal,time,families:ranked,recommendations,alternatives};
}
export function learningPlan(stage:Stage,exp:Experience|undefined,goal:string,time:string,role:Role) {
  const pace=time==="light"?"Set aside two short sessions each week; split each step across several weeks.":time==="intensive"?"Use several regular sessions each week, with time for practice and reflection.":"Practice in manageable sessions over the next few weeks.";
  const foundation=exp==="practical"&&stage!=="school"?"Review gaps in your existing experience: "+role.skills.join(", ")+".":"Explore the basics of "+role.skills.slice(0,2).join(" and ")+". Start with a small guided exercise.";
  const next=stage==="school"?"Show what you created to a trusted adult or teacher. Discuss which activity felt most enjoyable.":goal==="job"?"Document what you built, lessons learned and evidence of your process for an internship or entry-level portfolio.":goal==="switch"?"Map your previous work skills to this role and document the gaps you still need to close.":goal==="grow"?"Identify a low-risk workplace problem where you can practise, and share your findings with your team.":goal==="build"?"Share a small prototype with a trusted reviewer and improve it using their feedback.":"Reflect on which tasks you enjoyed, then compare a related role.";
  return {pace, steps:[foundation,role.project+". Keep the scope small, and note what works or needs improvement.",next]};
}
export const roleCount=roles.length;
