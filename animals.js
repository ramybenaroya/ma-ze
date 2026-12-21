'use strict';

// All the pieces share a 100-unit canvas and the same outline as the chick.
const Animals = (() => {
  const ink='#29233f', cream='#fff3d6', pink='#ff94a2', white='#fffdf9';
  const pair=art=>art+'<g transform="translate(100 0) scale(-1 1)">'+art+'</g>';
  const p=(d,fill='none',width=4.6,color=ink)=>
    '<path d="'+d+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+width+'"/>';
  const patch=(d,fill)=>p(d,fill,0);
  const oval=(x,y,rx,ry,fill=ink,width=0,angle=0)=>
    '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke-width="'+width+'" transform="rotate('+angle+' '+x+' '+y+')"/>';
  const dot=(x,y,r,c=ink,w=0)=>oval(x,y,r,r,c,w);
  const eye=(x,y,r=4.7)=>oval(x,y,r,r*1.22)+dot(x-r*.28,y-r*.44,r*.33,white);
  const eyes=(x,y,r)=>pair(eye(x,y,r));
  const blush=(x,y,color=pink)=>pair(oval(x,y,5.8,3.6,color));
  const smile=y=>p('M42 '+y+'q8 9 16 0','none',3.8);
  const nose=(y,c=ink)=>p('M43 '+y+'q7-6 14 0 1 4-7 8-8-4-7-8Z',c,2.8);
  const muzzle=(y,c=ink)=>nose(y,c)+p('M50 '+(y+7)+'q-5 8-11 2m11-2q5 8 11 2','none',3.3);
  const glint=(d='M22 40Q26 30 36 28')=>p(d,'none',5,'#ffffffa8');
  const round=(color,y=55,rx=40,ry=35)=>oval(50,y,rx,ry,color,5);
  const ears=(x,y,outer,inner,size=13)=>pair(dot(x,y,size,outer,4.8)+dot(x,y,size*.54,inner));
  const pups=(outer,inner)=>pair(p('M11 48Q7-3 19 8L46 30Z',outer)+patch('M18 33 17 16 31 29Z',inner));
  const critters=[{id:'chick',name:'Chick',he:'אפרוח'}];
  function add(id,name,he,art){
    const symbol='<symbol id="pet-'+id+'" viewBox="0 0 100 100"><g stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">'+art+'</g></symbol>';
    critters.push({id:'pet-'+id,name,he,symbol});
  }

  add('frog','Frog','צפרדע',
    p('M15 40C4 8 41 1 46 24H54C60 1 96 8 85 40 110 68 85 91 50 91S-10 68 15 40Z','#70e983',5)+
    patch('M14 69Q50 49 86 69C77 92 24 95 14 69Z','#c8fb9d')+
    pair(dot(30,33,13.6,white,3)+eye(31,34,6.7))+
    blush(19,59)+pair(dot(46,50,1.85))+p('M34 61Q50 82 66 61','none',4.1));

  add('hamster','Hamster','אוגר',
    ears(20,24,'#eca34d',pink,14.5)+
    p('M14 44C15 9 84 9 86 44Q106 71 81 85C64 95 36 95 19 85Q-6 71 14 44Z','#ffbb63',5)+
    patch('M46 21Q47 53 23 56C-5 61 13 90 50 90S105 61 77 56Q53 53 54 21Z',white)+
    eyes(29,47,5.4)+blush(22,63)+p('M45 66V76H55V66',white,2.6)+muzzle(55,'#ff909d')+
    pair(oval(31,81,8,6,'#ffe4c2',3.2,22)));

  add('pig','Pig','חזיר',
    pair(p('M11 47C-3 15 2 5 35 24L24 42Z','#fb86a8')+patch('M12 24 24 29 14 36Z','#dc5885'))+
    round('#ffafc2',54,41,38)+glint()+eyes(30,48)+blush(21,61,'#ff7299')+
    oval(50,65,19,13,'#ff779b',3.8)+pair(oval(43,65,3.4,5.5)));

  add('duck','Duck','ברווז',
    p('M44 20Q31 6 42 5L53 13Q64 1 68 10L62 20C96 29 101 88 51 89S1 29 44 20Z',white,5)+
    glint('M35 28Q27 30 23 39')+eyes(32,46,5.2)+blush(23,59)+
    p('M27 63C32 57 41 51 50 54Q60 52 73 63C84 75 16 75 27 63Z','#ffc133',3.6)+
    p('M29 69Q50 74 71 69C67 86 33 86 29 69Z','#ff9131',3.5));

  add('cow','Cow','פרה',
    pair(p('M23 41C-3 52-5 13 28 31Z','#4f4863')+
      p('M24 30Q13 19 23 7Q26 18 40 21Z','#ffd56b',4))+
    p('M14 57C12 25 31 17 50 17S88 25 86 57Q85 89 50 89T14 57Z',white,5)+
    patch('M18 41Q23 20 48 20C52 32 39 32 45 45Q44 64 18 59Z','#51495f')+
    eye(67,45)+oval(33,45,5.6,6.7,white)+eye(33,45,4.1)+
    oval(50,73,33,19,'#ffabb9',4.4)+pair(oval(35,70,3.6,5.1,ink,0,-16))+smile(78));

  add('horse','Horse','סוס',
    pair(p('M21 38Q6 14 18 5Q33 9 40 29Z','#bf734a')+patch('M22 27 19 14 30 25Z',pink))+
    p('M19 65C11 17 33 16 50 16S89 17 81 65Q80 90 50 91T19 65Z','#da9053',5)+
    patch('M42 23Q52 42 42 70H59Q49 46 61 22Z',cream)+
    p('M27 28Q33 7 55 6Q76 4 76 21L66 18Q69 32 53 38L54 26Q39 40 26 35Z','#7a4239',4)+
    eyes(34,48)+oval(50,74,29,19,'#ffdfa7',4.2)+pair(oval(37,70,3.5,4.7,ink,0,-30))+smile(78));

  add('dog','Dog','כלב',
    round('#ffd18c',53,37,37)+
    pair(p('M28 23C12 9-1 45 7 60Q17 72 23 48L31 29Z','#9f573f'))+
    oval(64,45,11,14,'#af6344',0,-23)+
    patch('M26 67Q50 46 74 67C86 88 14 88 26 67Z',cream)+
    eyes(35,46,4.9)+blush(26,59)+p('M42 69C39 93 61 93 58 69Z','#ff869f',3.5)+
    muzzle(58));

  add('cat','Cat','חתול',
    p('M12 37Q6 5 15 7L36 21Q50 18 64 21L85 7Q94 5 88 37C106 78 73 91 50 91S-6 78 12 37Z','#ffb450',5)+
    pair(patch('M17 32 16 15 30 25Z',pink)+patch('M10 48 22 53 10 58Z','#e97729'))+
    patch('M38 23L42 36 46 22 50 39 54 22 58 36 62 23Z','#e97729')+
    oval(50,69,23,16,cream)+eyes(32,51)+muzzle(59,'#ff9298')+
    pair(p('M21 63 6 60M21 69 7 73','none',3.6)));

  add('mosquito','Mosquito','יתוש',
    pair(p('M43 62C22 75-11 37 10 24Q24 17 39 51Z','#b8efff')+glint('M12 35Q13 29 19 32')+
      p('M40 59 23 64 14 77M39 67 30 79 21 85M43 27 32 10 24 9','none',4))+
    oval(50,65,14,27,'#8173bb',4)+p('M38 65Q50 70 62 65M40 77Q50 82 60 77','none',4.1)+
    oval(50,40,25,22,'#b5a2fa',4)+pair(dot(38,38,14,white,3.6)+eye(39,39,6))+
    p('M43 52 51 49 76 83Z','#ff697f',3.5));

  add('goat','Goat','עז',
    pair(p('M25 36Q13 10 32 4Q29 20 43 27Z','#cc9253')+
      p('M26 33Q-2 19 6 42Q13 56 27 46Z','#f3d6af'))+
    p('M41 76 42 93 50 89 55 97 62 77Z',cream,4)+
    p('M20 39C18 19 36 20 50 20S82 19 80 39C82 60 69 86 50 86S18 60 20 39Z','#fff7dd',5)+
    pair(patch('M24 34Q29 27 42 27L36 60Q22 57 24 34Z','#d89e75'))+
    p('M36 25Q34 11 48 18Q55 9 63 21L59 30 52 27 46 33Z',white,3.4)+
    eyes(35,45,4.4)+blush(31,56)+muzzle(60,'#ae7168'));

  add('rabbit','Rabbit','ארנב',
    pair(oval(29,30,12,27,white,4.9,-18)+oval(28,29,5.8,18,'#ffa8c0',0,-18))+
    round(white,63,38,30)+eyes(32,58)+blush(24,70)+muzzle(64,'#ff91a2'));

  add('panda','Panda','פנדה',
    pair(dot(20,24,15,'#494561',4.8))+round(white,54,42,37)+
    pair(oval(31,49,12,15,'#413f57',0,33)+oval(32,49,5,6.5,white)+eye(32,49,3.8))+
    blush(22,67)+muzzle(61));

  add('fox','Fox','שועל',
    p('M16 42Q3 14 11 6Q24 8 37 25Q51 21 63 25Q76 8 89 6Q97 14 84 42L96 61 86 63 91 70Q62 91 50 92T9 70L14 63 4 61Z','#ff873a',5)+
    pair(patch('M21 34 15 15 30 28Z','#663c42'))+
    patch('M11 59Q36 54 50 76Q64 54 89 59L82 62 87 69Q50 109 13 69L18 62Z',cream)+
    eyes(33,51)+blush(24,66)+nose(68));

  add('lion','Lion','אריה',
    p('M32 14Q50-7 68 14Q90 10 88 33Q107 49 89 65Q92 91 69 88Q51 106 31 88Q8 91 11 65Q-7 49 12 33Q9 11 32 14Z','#df682b',5)+
    ears(29,32,'#ffcb5f','#df873a',10)+round('#ffcb5f',54,31,29)+
    eyes(37,48,4.2)+pair(dot(44,64,10,cream))+muzzle(55));

  add('elephant','Elephant','פיל',
    pair(oval(22,49,19,30,'#a5bdf7',4.6)+oval(20,50,11,19,'#f8acbe'))+
    round('#a5bdf7',46,30,34)+glint('M33 28Q37 21 46 21')+
    eyes(36,44,4.3)+blush(32,55)+
    pair(p('M29 63Q27 80 40 79L42 66Z',white,3.4))+
    p('M40 59C34 97 71 103 74 77Q70 69 64 75Q55 83 59 59','#a5bdf7',4.8)+
    p('M46 62H54M46 70H53','none',3,'#6179bb'));

  add('penguin','Penguin','פינגווין',
    pair(oval(33,86,14,8,'#ffae31',3.5,-16))+
    p('M16 42Q17 8 50 8T84 42L94 63Q99 81 83 73C77 92 23 92 17 73Q1 81 6 63Z','#474d77',5)+
    patch('M50 34C30 12 20 48 21 58Q23 82 50 82T79 58C80 48 70 12 50 34Z',white)+
    eyes(35,48)+blush(29,61)+p('M41 56Q50 49 59 56L50 65Z','#ffb732',3.2));

  add('monkey','Monkey','קוף',
    ears(18,55,'#ad633e','#ffb18c',15)+
    p('M17 52Q16 23 41 20Q36 8 49 14Q66 5 62 21C98 26 91 90 50 90Q15 90 17 52Z','#ab6746',5)+
    p('M50 40C28 16 14 52 29 60Q15 83 50 83T71 60C86 52 72 16 50 40Z','#ffdaa4',3.4)+
    eyes(36,50,4.3)+pair(dot(46,60,1.7))+smile(68));

  add('koala','Koala','קואלה',
    pair(p('M34 28C25 0-5 13 7 38L4 45 13 47 13 54 31 50Z','#b9b1d5')+dot(20,33,11,'#ffaabb'))+
    round('#b9b1d5',55,36,34)+glint('M33 34Q38 29 45 29')+
    oval(50,68,17,15,white)+eyes(30,51,4.3)+blush(28,62)+
    oval(50,55,9,13,ink)+oval(47,50,3,4,'#817a96')+smile(70));

  add('tiger','Tiger','טיגריס',
    ears(20,23,'#ff9236','#5e4650')+round('#ffa73f',55,41,37)+
    pair(patch('M12 47 26 54 11 57ZM14 39 29 43 19 32ZM14 68 25 63 13 61Z',ink))+
    patch('M34 24L40 35 42 21 50 43 58 21 60 35 66 24Q53 17 34 24Z',ink)+
    pair(oval(40,69,16,14,cream))+eyes(33,49)+muzzle(57,'#7b4349'));

  add('bee','Bee','דבורה',
    pair(p('M44 29 30 9','none',4)+dot(29,10,6,ink)+oval(24,37,13,23,'#ccf4ff',4.6,-44))+
    round('#ffdd48',59,43,33)+
    p('M17 44Q11 60 23 80M83 44Q89 60 77 80','none',8)+
    eyes(35,54)+blush(32,66)+smile(67)+glint('M33 38Q38 34 48 34'));

  add('owl','Owl','ינשוף',
    p('M13 34 9 11 32 20Q50 13 68 20L91 11 87 34Q105 91 50 91T13 34Z','#b98cf6',5)+
    patch('M23 59Q50 72 77 59Q81 86 50 88T23 59Z','#ffe3c4')+
    pair(dot(32,45,18,cream,3.7)+eye(33,45,8.4)+p('M32 70 37 75 42 70','none',3.4,'#dc956d'))+
    p('M42 56 50 52 58 56 50 66Z','#ffb330',3));

  add('turtle','Turtle','צב',
    pair(oval(20,68,11,21,'#78ca70',4.2,48)+oval(34,82,10,12,'#78ca70',4.2,29))+
    oval(50,60,35,28,'#8ad453',4.5)+
    p('M31 56 50 49 69 56 63 77 37 77Z','#54ac75',3.5)+
    p('M37 77 32 82M63 77 68 82M31 58 17 62M69 58 83 62','none',3.5)+
    round('#acdf6b',37,34,28)+glint('M29 24Q34 18 41 18')+
    eyes(34,33)+blush(27,43)+smile(46));

  add('octopus','Octopus','תמנון',
    p('M17 55C10-4 90-4 83 55Q82 68 91 66C106 65 94 91 77 83Q68 99 52 86Q34 101 24 84C4 91-5 65 10 66Q19 68 17 55Z','#ff84ae',5)+
    glint('M27 32Q30 23 43 21')+eyes(34,44,5.1)+blush(26,56,'#ef5080')+
    dot(50,56,7,'#ffd1d5',3.5)+dot(50,56,2.7)+
    p('M24 84Q20 80 21 75M52 86Q46 82 48 76M77 83Q71 79 72 75','none',4));

  return critters;
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Animals;
