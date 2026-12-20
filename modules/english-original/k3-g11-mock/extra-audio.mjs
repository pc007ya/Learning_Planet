const passage={
  "ginger": [
    "Miss Hazelnut bakes a gingerbread man. He jumps up, runs out the door, and calls back, “You can’t catch me!” Barkley sees him near the house and runs after him. Later, Red Fox tells the gingerbread man that he looks tired. The fox asks him to sit beside him. The gingerbread man stops to rest. Then the fox swallows him.",
    "./voice/vc1af63c577ce5f9.mp3"
  ],
  "corn": [
    "Grandma’s grandchildren ask her to bake a little man made of cornbread. She bakes Cornbread Man, but he runs away! When he reaches a river, he sees Coyote waiting there. Cornbread Man wants to cross the river. Coyote offers to carry him on his head. But when Coyote opens his mouth, Cornbread Man jumps up and runs away.",
    "./voice/v9f590854bf9479d.mp3"
  ],
  "best": [
    "Kate loves adventure stories, where she can explore new places. Manny likes books about animals. He imagines that the animals are his pets. Sara likes fairy tales. She pretends to live in a huge castle. The three children can’t agree on the best kind of story. Their teacher, Ms. Ford, gives them one more book to read together. Soon they are all laughing. They all like this last story.",
    "./voice/ve2bdc7b904ce849.mp3"
  ]
};
const match={
  "fast": "./voice/v115dc3606fbf869.mp3",
  "not slow": "./voice/v7e3f3433d1ed94f.mp3",
  "soon": "./voice/v4a754148b88a68e.mp3",
  "in a short time": "./voice/vaaa65182454f4f1.mp3",
  "down": "./voice/v908aec4512d80ff.mp3",
  "toward the ground": "./voice/v63aeb7303392c8f.mp3",
  "baking": "./voice/v56bbbb0a1a7c2cf.mp3",
  "cooking in an oven": "./voice/v282f8bd75bb0d30.mp3",
  "jumped": "./voice/vf948c4eb7f17fdb.mp3",
  "went up off the ground": "./voice/vdee20ebb60455d6.mp3",
  "gobbled": "./voice/v02ca5a2854fa42e.mp3",
  "ate quickly": "./voice/vb64e6131fe59dd7.mp3",
  "castle": "./voice/v913a53d7df2fad6.mp3",
  "a building with towers": "./voice/v7a46241e9a37034.mp3",
  "pretend": "./voice/v0c6321751759867.mp3",
  "make believe": "./voice/vd9e4aeca076ea60.mp3",
  "explorer": "./voice/v1c467339c960a10.mp3",
  "a person who looks for new places": "./voice/v8bb08f27ed12fbd.mp3",
  "king": "./voice/ve81dfe69841ad2f.mp3",
  "a man who rules a kingdom": "./voice/vdc8756a8baf9c82.mp3",
  "lion": "./voice/vfc59487712bbe89.mp3",
  "a big cat with a mane": "./voice/vc26311cb0d74228.mp3",
  "leopard": "./voice/v359f7793cbd65f1.mp3",
  "a big cat with spots": "./voice/v7104d9457b81f3d.mp3"
};
export function passageVoice(bucket,paragraphs){
 const row=Object.hasOwn(passage,bucket)?passage[bucket]:null;
 return row&&Array.isArray(paragraphs)&&row[0]===paragraphs.join(' ')?row[1]:null;
}
export function matchVoice(text){
 return Object.hasOwn(match,text)?match[text]:null;
}
