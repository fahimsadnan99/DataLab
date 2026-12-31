'use strict';
/* one colour scale for the whole site, like the colormap of a heatmap: t from 0 to 1 */
/* each course owns one of the colormaps a data scientist meets every day: warm, green, blue */
const MAPS={da:[[94,24,32],[140,36,32],[184,60,36],[212,102,48],[226,152,66],[236,196,110]],ds:[[16,60,50],[24,92,72],[48,128,94],[98,162,112],[158,194,132],[214,222,158]],jr:[[18,44,84],[28,76,130],[48,112,170],[92,150,198],[146,186,216],[198,218,232]],all:[[58,110,170],[72,150,160],[120,175,130],[222,180,84],[216,116,60],[186,56,44]]};
const CR=(t,c)=>{const S=MAPS[c]||MAPS.all,x=Math.max(0,Math.min(.9999,t))*(S.length-1),i=x|0,f=x-i;return S[i].map((v,k)=>Math.round(v+(S[i+1][k]-v)*f))},CM=(t,c)=>`rgb(${CR(t,c).join(' ')})`;
/* the colour and the text colour that can be read on it */
const HS=(t,c)=>{const L=CR(t,c).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4),y=.2126*L[0]+.7152*L[1]+.0722*L[2];return `--h:${CM(t,c)};--hi:${y>.19?'#14202e':'#fff'}`};
const sr8=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const LOGO='<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="21" width="9" height="16" rx="3" fill="#a5301f"/><rect x="15.500" y="12" width="9" height="25" rx="3" fill="#1c6650"/><rect x="28" y="3" width="9" height="34" rx="3" fill="#1f4e86"/></svg>';
/* a picture drawn as a figure in a plot: ticks on two sides */
const PLOT=p=>`<div class="plot"><div class="fig">${p}</div></div>`;
const T8=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o}>${s}</text>`;
/* front page: a model that really learns. A 4th-degree curve is fitted by gradient descent; a tap adds a point */
function mountFit(el){
 const W=640,H=430,X=x=>54+(x+1)/2*560,Y=y=>205-y*140,B=x=>[1,x,(3*x*x-1)/2,(5*x**3-3*x)/2,(35*x**4-30*x*x+3)/8],r=sr8(11),P=[...Array(26)].map((_,i)=>{const x=-0.96+1.92*i/25;return[x,.62*Math.sin(2.700*x+.35)+.22*x+(r()-.5)*.5]});
 let w,n,hist,raf=0;
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="বিন্দুগুলোর মাঝখান দিয়ে একটা রেখা নিজে নিজে বাঁক নিচ্ছে। এভাবেই model শেখে"><g class="gl">${[...Array(9)].map((_,i)=>`<path d="M${54+i*70} 24V360"/>`).join('')}${[...Array(7)].map((_,i)=>`<path d="M54 ${24+i*56}H614"/>`).join('')}</g><path class="rs"/><path class="cv"/><g class="pt"></g><path class="ax" d="M54 24V360H614"/>${T8(334,392,'বিজ্ঞাপনের খরচ','text-anchor="middle"')}${T8(28,192,'বিক্রি','text-anchor="middle" transform="rotate(-90 28 192)"')}<g class="ls"><rect x="414" y="246" width="190" height="104" rx="10"/><path class="lc"/>${T8(428,270,'ভুল (loss)')}<text class="lv" x="590" y="270" text-anchor="end"></text></g></svg><div class="fitc"><button type="button" class="btn">আবার শেখাই</button><p role="status"></p></div>`;
 const q=s=>el.querySelector(s),svg=q('svg'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,pr=x=>B(x).reduce((s,b,k)=>s+b*w[k],0);
 const step=()=>{const g=[0,0,0,0,0];let L=0;for(const[x,y]of P){const b=B(x),e=b.reduce((s,v,k)=>s+v*w[k],0)-y;L+=e*e;b.forEach((v,k)=>g[k]+=2*e*v/P.length)}w=w.map((v,k)=>v-.16*g[k]);hist.push(L/P.length);n++};
 const draw=()=>{q('.cv').setAttribute('d','M'+[...Array(81)].map((_,i)=>{const x=-1+i/40;return X(x).toFixed(1)+' '+Y(Math.max(-1.1,Math.min(1.28,pr(x)))).toFixed(1)}).join('L'));q('.rs').setAttribute('d',P.map(([x,y])=>`M${X(x).toFixed(1)} ${Y(y).toFixed(1)}V${Y(pr(x)).toFixed(1)}`).join(''));
  q('.pt').innerHTML=P.map(([x,y])=>`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="7" fill="${CM(Math.abs(pr(x)-y)/.6)}"/>`).join('');const m=hist[0]||1;q('.lc').setAttribute('d','M'+hist.map((v,i)=>`${(428+i/300*162).toFixed(1)} ${(338-v/m*52).toFixed(1)}`).join('L'));q('.lv').textContent=hist[hist.length-1].toFixed(3)};
 const say=s=>{q('p').textContent=s},end='শেখা শেষ। গ্রাফে যেকোনো জায়গায় চাপ দিন, নতুন বিন্দু বসবে আর model আবার শিখবে।';
 const loop=()=>{if(!el.isConnected)return;step();draw();if(n<300)raf=requestAnimationFrame(loop);else say(end)};
 const start=()=>{cancelAnimationFrame(raf);w=[-.5,-.5,0,0,0];n=0;hist=[];if(still){while(n<300)step();draw();say(end)}else{say('Model শিখছে: প্রতি ধাপে ভুল একটু করে কমছে।');loop()}};
 svg.onclick=e=>{const m=svg.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m),x=(p.x-54)/280-1,y=(205-p.y)/140;if(x<-1||x>1||y<-1.1||y>1.28)return;if(P.length>45)P.shift();P.push([x,y]);start()};
 q('button').onclick=start;start()}
/* the three course pictures */
const VIZ={
da:(()=>{const v=[42,58,50,74,88,112],g=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="pn"/>`;return `<svg class="viz" viewBox="0 0 620 400" role="img" aria-label="একটা নমুনা dashboard: ওপরে তিনটা সংখ্যা, নিচে bar chart আর donut chart"><rect width="620" height="400" class="bg"/>${[['বিক্রি','৮.৪ লাখ',.05],['গ্রাহক','১,২৫০',.4],['ফেরত','৩%',.95]].map(([a,b,t],i)=>g(24+i*194,24,184,84)+`<rect x="${24+i*194}" y="38" width="6" height="56" rx="3" fill="${CM(t)}"/>`+T8(46+i*194,56,a,'class="mu" font-size="17"')+T8(46+i*194,92,b,'font-size="29" font-weight="700"')).join('')}${g(24,122,378,254)}${v.map((h,i)=>`<rect x="${52+i*57}" y="${340-h*1.6}" width="38" height="${h*1.6}" rx="5" fill="${CM(i/5)}"/>${T8(71+i*57,362,['Jan','Feb','Mar','Apr','May','Jun'][i],'class="mu" text-anchor="middle" font-size="14"')}`).join('')}${g(412,122,184,254)}${[[0,46,.05],[46,28,.45],[74,16,.75],[90,10,.98]].map(([a,b,t])=>`<circle cx="504" cy="212" r="54" fill="none" stroke="${CM(t)}" stroke-width="26" pathLength="100" stroke-dasharray="${b-1.5} ${101.5-b}" stroke-dashoffset="${-a}" transform="rotate(-90 504 212)"/>`).join('')}${[['ঢাকা',.05],['খুলনা',.45],['সিলেট',.75]].map(([s,t],i)=>`<circle cx="446" cy="${310+i*23}" r="6" fill="${CM(t)}"/>`+T8(462,316+i*23,s,'font-size="16"')).join('')}</svg>`})(),
ds:(()=>{const L=[4,6,6,3],xs=[92,236,380,524],y=(n,i)=>190+(i-(n-1)/2)*(n>4?56:n>3?76:96),r=sr8(5);let e='',c='';L.forEach((n,k)=>{for(let i=0;i<n;i++){if(k<3)for(let j=0;j<L[k+1];j++){const w=r();e+=`<path d="M${xs[k]} ${y(n,i)}L${xs[k+1]} ${y(L[k+1],j)}" stroke="${CM(w)}" stroke-opacity="${(.15+w*.6).toFixed(2)}" stroke-width="${(1+w*2.400).toFixed(1)}"${w>.78?' class="fl8"':''}/>`}c+=`<circle cx="${xs[k]}" cy="${y(n,i)}" r="20" fill="${CM(r())}" stroke="#fff" stroke-width="3"/>`}});return `<svg class="viz" viewBox="0 0 620 400" role="img" aria-label="একটা neural network: বাঁ থেকে ডানে চার সারি বিন্দু, রঙিন রেখায় জোড়া"><rect width="620" height="400" class="bg"/>${e}${c}${T8(92,384,'Input','text-anchor="middle" class="mu" font-size="17"')}${T8(308,384,'Hidden layer','text-anchor="middle" class="mu" font-size="17"')}${T8(524,384,'Output','text-anchor="middle" class="mu" font-size="17"')}</svg>`})(),
jr:(()=>{const Y=[2027,2028,2029,2030,2031],S=['SQL','Stats','MLOps','AI','Lead'],h=[70,112,160,214,276];return `<svg class="viz" viewBox="0 0 620 400" role="img" aria-label="২০২৭ থেকে ২০৩১, প্রতি বছরে দক্ষতা এক ধাপ করে বাড়ছে"><rect width="620" height="400" class="bg"/>${[90,160,230,300].map(y=>`<path d="M40 ${y}H590" class="gr"/>`).join('')}${h.map((v,i)=>`<rect x="${44+i*110}" y="${352-v}" width="98" height="${v}" rx="8" fill="${CM(i/4)}"/><text x="${93+i*110}" y="${352-v+36}" text-anchor="middle" font-size="23" font-weight="700" style="fill:#0b1433">${S[i]}</text>${T8(93+i*110,380,Y[i],'text-anchor="middle" class="mu" font-size="17"')}`).join('')}<path d="M${h.map((v,i)=>`${93+i*110} ${330-v}`).join('L')}" class="wl8"/>${h.map((v,i)=>`<circle cx="${93+i*110}" cy="${330-v}" r="7" fill="#fff"/>`).join('')}</svg>`})(),
/* forgetting curve: every review lifts memory again and it falls more slowly */
rev:(()=>{const D=[0,1,3,7,16,35],X=d=>50+Math.sqrt(d/42)*350,Yy=m=>210-m*160,K=[1.1,2.600,6,14,30,60];let s='';D.forEach((a,i)=>{const b=D[i+1]??42,p=[...Array(15)].map((_,k)=>{const d=a+(b-a)*(k/14)**2;return X(d).toFixed(1)+' '+Yy(Math.exp(-(d-a)/K[i])).toFixed(1)});s+=`<path d="M${p.join('L')}" stroke="${CM(i/5)}" stroke-width="5" fill="none" stroke-linecap="round"/>`+(i?`<path d="M${X(a)} 210V50" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 5"/><circle cx="${X(a)}" cy="50" r="6" fill="#fff"/>`+T8(X(a),230,String(a).replace(/\d/g,x=>'০১২৩৪৫৬৭৮৯'[x]),'text-anchor="middle" font-size="16"'):'')});return `<svg class="viz" viewBox="0 0 430 262"><rect width="430" height="262" class="bg"/><path d="M50 30V210H410" class="axw"/>${s}${T8(230,253,'কত দিন পর ঝালাই','text-anchor="middle" class="mu" font-size="15"')}${T8(28,130,'মনে আছে','text-anchor="middle" class="mu" font-size="15" transform="rotate(-90 28 130)"')}</svg>`})(),
/* gradient descent walking down a parabola */
math:(()=>{const X=x=>215+x*80,Yy=x=>216-x*x*40;let x=-2.050,p=[];for(let i=0;i<7;i++){p.push(x);x*=.62}return `<svg class="viz" viewBox="0 0 430 262"><rect width="430" height="262" class="bg"/>${[60,115,170].map(y=>`<path d="M30 ${y}H400" class="gr"/>`).join('')}<path d="M30 222H400" class="axw"/><path d="M${[...Array(61)].map((_,i)=>{const v=-2.100+i*.07;return X(v).toFixed(1)+' '+Yy(v).toFixed(1)}).join('L')}" class="wl8"/>${p.map((v,i)=>`<circle cx="${X(v)}" cy="${Yy(v)}" r="${12-i*.7}" fill="${CM(1-i/6)}" stroke="#fff" stroke-width="2"/>`).join('')}${T8(215,70,'y = x²','font-size="30" font-weight="700" text-anchor="middle"')}${T8(215,247,'সবচেয়ে কম ভুল এখানে','text-anchor="middle" class="mu" font-size="15"')}</svg>`})(),
/* a calendar heatmap */
plan:(()=>{const r=sr8(3);return `<svg class="viz" viewBox="0 0 430 262"><rect width="430" height="262" class="bg"/>${[...Array(60)].map((_,i)=>{const a=i%10,b=i/10|0;return `<rect x="${27+a*38}" y="${18+b*38}" width="32" height="32" rx="7" fill="${i<37?CM(.05+i/45+r()*.1):'#fff'}" fill-opacity="${i<37?1:.12}"/>`}).join('')}</svg>`})()};
const IC=k=>`<i class="ic" aria-hidden="true"><svg viewBox="0 0 24 24">${{story:'<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M8 9h8M8 12.500h5"/>',more:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>',quiz:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',lab:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.600"/><circle cx="15" cy="17" r="2.600"/>',pen:'<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/><path d="M14 7l3 3"/>'}[k]}</svg></i>`;

/* ---- course order and lessons. t = topics in learning order; numbers on the site come from this order ---- */
const STG={
da:[{h:'শুরু আর Excel',p:'একদম শূন্য থেকে। Excel-এর সহজ আর কঠিন, দুটোই একসঙ্গে শেষ।',o:'এলোমেলো sheet থেকে pivot table আর chart বানাবেন',t:[1,2,7],c:1,s:3},
{h:'Python',p:'Excel যেখানে হাঁপিয়ে যায়, সেখান থেকে শুরু।',o:'হাজার ফাইলের কাজ একটা script-এ সারবেন',t:[3,5],c:2,s:2},
{h:'SQL আর সংখ্যার মানে',p:'গুদাম থেকে ডেটা তোলা, তারপর সেটা বোঝা।',o:'প্রশ্ন শুনে query লিখবেন, আর গড়ের ফাঁদ ধরবেন',t:[4,10],c:3,s:2},
{h:'ছবি এঁকে বোঝানো',p:'একই ডেটা, তিন রকম dashboard।',o:'Manager-কে দেখানোর মতো dashboard বানাবেন',t:[11,12,9],c:4,s:3},
{h:'কাজে নামা',p:'AI সহকারী, Git, পুরো একটা project, তারপর চাকরি।',o:'GitHub-এ তোলা একটা আসল project থাকবে',t:[6,8,13,14],c:1,s:5}],
ds:[{h:'ঘর গোছানো আর Python',p:'দরকারি জিনিস বসানো, তারপর Python গোড়া থেকে।',o:'নিজের কম্পিউটারে Python আর Jupyter চালাবেন',t:[15,16,18,17],c:2,s:5},
{h:'হাতে-কলমে ডেটা',p:'আগে দুটো ছোট project, তারপর হাজার গুণ দ্রুত হওয়ার অস্ত্র।',o:'ময়লা ডেটা পরিষ্কার করে chart এঁকে দেখাবেন',t:[19,20,21,22,23],c:3,s:5},
{h:'ডেটা আনা',p:'Database থেকে, আর website থেকে।',o:'নিজের ডেটা নিজেই জোগাড় করবেন',t:[25,24],c:4,s:2},
{h:'আন্দাজের অঙ্ক',p:'সম্ভাবনা থেকে যন্ত্রকে শেখানোর শুরু।',o:'প্রথম ML model বানাবেন',t:[26,27,28],c:1,s:3},
{h:'যন্ত্রকে শেখানো',p:'বাড়ির দাম বলা থেকে হাতের লেখা চেনা।',o:'একটা পুরো ML project, শুরু থেকে শেষ',t:[29,30,31],c:2,s:3},
{h:'LLM আর AI সহকারী',p:'ChatGPT ভেতরে কী করে, আর তাকে কীভাবে খাটাবেন।',o:'AI-কে দিয়ে কাজ করাবেন, ভুলও ধরবেন',t:[33,34],c:3,s:2},
{h:'সবার সামনে আনা',p:'Git, website, Colab, আর নিজের বানানো AI শিক্ষক।',o:'RAG দিয়ে নিজের একটা AI সহকারী চালু করবেন',t:[35,32,36,37,38],c:4,s:5}],
jr:[{h:'আগে এগুলো',p:'রাস্তা চেনা, interview-এর বড় দুই বাধা, আর Python ও SQL পাকা করা।',o:'Statistics আর SQL-এর প্রশ্নে আটকাবেন না',t:[39,40,41,50],c:1,s:6},
{h:'ভিড়ে আলাদা হওয়া',p:'শক্ত model, আগামীর হিসাব, অফিসের মানের code, আর ডেটার পাইপ।',o:'আপনার project দেখতে অফিসের কাজের মতো হবে',t:[42,43,44,45],c:2,s:6},
{h:'চালু করা, তারপর চাকরি',p:'Model সবার হাতে দেওয়া, AI দিয়ে আসল কাজ, বোঝানো, আর CV থেকে offer।',o:'চালু link, এক পাতার CV, আর আবেদনের plan',t:[46,47,48,49],c:3,s:6}]};
/* small neighbouring lessons are read as one: [name, how many of the course videos]. nothing is left out */
const GRP={
1:[['What Data Analytics Is',3],['The Workflow and the Tools',2],['',1]],
2:[['Getting Started with Excel',4],['Entering Data and Making It Look Good',3],['Formulas and References',3],['Excel Functions',2],['',1],['Editing, Formatting and Conditional Formatting',3],['Sorting, Filtering and Random Data',2],['Images, Shapes and Charts',2],['Printing, Templates and Linking Sheets',3]],
3:[['Setting Up Python',4],['Variables, Types and Input',3],['Operators, Strings and f-Strings',3],['Lists, Tuples, Sets and Dictionaries',4],['Conditions and Loops',2],['Functions and Scope',2],['Files and Errors',2],['',1],['Coding with AI Help',3],['Mini Projects: Organizer, Typing Test, Quiz',3],['Mini Projects: PDF Merger, Reminder, Passwords',3]],
4:[['Databases, MySQL and the First Query',5],['Creating, Filling and Reading a Table',3],['Updating, Altering and Transactions',3],['Constraints and Primary Keys',2],['Sorting, Functions and Conditions',3],['Foreign Keys and JOINs',3],['Indexes and Views',2],['Subqueries, GROUP BY, UNION and ROLLUP',4],['Stored Procedures and Triggers',2],['Workbench and AI for SQL',2],['',1]],
5:[['Loops, List Comprehensions and Generators',3],['',1],['NumPy and Pandas: First Look',2],['Cleaning, Reading and Writing Data',3],['Charts with Matplotlib and Seaborn',3],['',1]],
6:[['',1],['Coding Agents: VS Code, Claude Code, Warp',2],['Quadratic AI and Manus AI',2],['',1]],
7:[['Lookups: VLOOKUP, HLOOKUP, XLOOKUP',4],['Splitting Text and Removing Duplicates',2],['Notes, Freeze Panes and Find & Replace',3],['Advanced Sorting and Subtotals',2],['Database Functions: DSUM and Friends',5],['Data Validation and Dropdowns',3],['Importing and Exporting Files',2],['Pivot Tables from Start to Finish',5],['Macros, VBA and Buttons',6],['Power Query: Connect, Clean, Refresh',3],['Power Query: Columns, Merging, Editing Steps',4],['',1],['PowerPivot and Data Models',4]],
8:[['Git, GitHub and the First Repository',3],['The Git Workflow, Working Alone',2],['Pushing, Pulling and Going Back',2],['Branches and Pull Requests',2],['.gitignore and Best Practices',2]],
9:[['The Web, HTML and CSS',3],['JavaScript and Chart.js',2],['',1],['AI Help and Deploying',2]],
10:[['Probability from Zero',3],['The Rules of Probability',2],["Conditional Probability and Bayes' Theorem",2],['Distributions: Uniform and Binomial',3],['Normal Distribution and Central Limit Theorem',2],['Mean, Median, Mode and Spread',3]],
11:[['Getting Started with Power BI',5],['First Visualization and Shapes',2],['Bar, Column, Line and Area Charts',3],['Cards and Column Quality',2],['Pie and Donut Charts: When Not To',2],['Slicers and Filters',2],['Tables and Matrix',2],['Relationships, DAX and M',3],['',1],['',1]],
12:[['Getting Started with Tableau',3],['First Chart and Filters',2],['More Charts and Maps',2],['Dashboard, Publishing and Wrap-up',3]],
13:[['The Problem and the Data',2],['',1],['Analyzing Demand and a Lesson Learnt',2],['Time-Sensitive Demand and Wrap-up',2]],
14:[['Conclusion and How to Apply for Jobs',2]],
15:[['What Data Science Is',2],['The Lifecycle and the Tools',2]],
16:[['Installing Anaconda',3],['Conda Workflow and Jupyter',3]],
17:[['Why Python, Variables and Strings',3],['Operators, Precedence and Input',3],['Conditions, Functions and Match Case',2],['f-Strings and Loops',2],['Lists, Tuples, Sets and Dictionaries',4],['Files and JSON',2],['',1],['List Comprehensions and Lambda',2]],
18:[['Free Tools: Quadratic AI and PyCharm Pro',2]],
19:[['Meet CodeBook and Clean the Data',2],['People and Pages You Might Like',2]],
20:[['The Story and Collecting the Data',2],['',1],['Finding the Top People and the Final Analysis',3]],
21:[['Why NumPy and Creating Arrays',2],['Indexing, Slicing and Axis',2],['Data Types, Broadcasting and Maths Functions',3]],
22:[['Series, DataFrames and How to Make Them',3],['',1],['Cleaning and Transforming Data',2],['Pivot, Group and Merge',3],['',1]],
23:[['First Charts with Matplotlib',2],['Bar, Pie and Stack Plots',3],['Histograms, Scatter Plots and Subplots',3],['Seaborn',2]],
24:[['Collecting Data and HTML for Scraping',3],['requests and Beautiful Soup',2]],
25:[['Databases and MySQL Setup',3],['Building and Filling Tables',3],['Selecting, Updating and Deleting',3],['Transactions, Date and Time',2],['Constraints and Foreign Keys',2],['JOIN and UNION',2],['Functions, Views and Indexes',3],['Subqueries, GROUP BY and Procedures',3]],
26:[['Probability from Zero',3],['The Rules of Probability',2],["Conditional Probability and Bayes' Theorem",2]],
27:[['Distributions: Uniform and Binomial',3],['Normal Distribution and Central Limit Theorem',2]],
28:[['What Machine Learning Is and How It Learns',2],['The First ML Models with Scikit-learn',3]],
29:[['History and Supervised Learning',2],['Unsupervised, Reinforcement and How to Choose',3]],
30:[['Real Problems and Datasets',2],['Iris: Training and Accuracy',2],['House Prices: The Plan and Measuring Errors',3],['EDA and a Fair Test Set',3],['Visualizing and Missing Data',2],['Categories, Scaling and How Scikit-learn Thinks',3],['Pipelines and ColumnTransformer',2],['Training, Saving and Wrap-up',3]],
31:[['Neural Networks, Perceptron and the Words',3],['',1],['PyTorch, TensorFlow, Keras and Setup',2],['MNIST: Reading Handwriting',2]],
32:[['The Web, HTML and CSS',3],['Flask, Static and Templates',3],['Forms, Jinja and Template Inheritance',3],['Messages, Query Parameters and an API',3]],
33:[['LLMs and Their History',2],['',1],['',1]],
34:[['',1],['Cursor AI and Claude Code',2]],
35:[['Git and Its Workflow',3],['History and Tracking Changes',2],['Branches and Merge Conflicts',3],['GitHub, Remotes and GitHub Desktop',3],['.gitignore, Stash and VS Code',3]],
36:[['Colab and the First Notebook',2],['Drive, Terminal and Snippets',2],['',1]],
37:[['The Plan for the AI Assistant',2],['Video to Text with Whisper',3],['Making Chunks for Every Video',3],['Embeddings with Pandas',2],['Finding and Checking the Best Chunks',3],['Prompt, LLM Answer and README',3],['Making the RAG Better',4]]};
