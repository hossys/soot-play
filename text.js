// Every word in the game. The game itself still explains nothing: these are only names, numbers, the menu and what somebody remembers.
const NAMES = {
  forest: 'Waking', swamp: 'Sleeping Water', cave: 'The Mouth of the Mountain', valley: 'Valley of Wind', river: 'The River Goes One Way',
  village: 'The Silent Village', wheat: 'The Scarecrows', mine: 'Under Stone', train: 'The Last Train', circus: 'The Empty Tent',
  street: 'City of Smoke', house: 'The House That Was', under: 'Further Down', factory: 'The Furnace', harbor: 'The Quay',
  ship: 'The Leaning Ship', roofs: 'Above the Smoke', flues: 'Inside the Chimneys', clock: 'Five to Midnight', ice: 'Thin Ice', snow: 'Home'
};
// Two sentences for every chapter, found by touching its picture. The second one is under soot until the chapter is behind him.
// Who is speaking is never said.
const LINES = {
  forest: ['You opened your eyes. I had almost stopped hoping.', 'You followed me. I knew you would.'],
  swamp: ['The water here is not deep. It is only patient.', 'Something down there knows your name. I did not let it call you.'],
  cave: ['It is so dark in here that I can only find you by your footsteps.', 'You never asked why the mountain let you out again.'],
  valley: ['The wind took your smell away for a whole day. I have never been so lost.', 'I stood on the last rock until I could hear you running.'],
  river: ['Everything that goes into this river goes the same way. So did you.', 'Your coat was dry when you came out. Did you notice?'],
  village: ['A light in every window, and nobody behind it.', 'The man with the lantern is looking for someone small. He has been looking all night.'],
  wheat: ['They are wearing your coat. Do not look at their faces.', 'The crows were there that night, too. They always come first.'],
  mine: ['Boys used to work down here. Some of them still do.', 'They carried lamps. You carried a brush. Nobody asked any of you.'],
  train: ['This train does not stop for us. It never did.', 'All the seats were empty. One of them was still warm.'],
  circus: ['You laughed here once. I can still hear where.', 'You bought two tickets. You always bought two.'],
  street: ['You know every chimney here. Hardly anyone knows your name.', 'A few of them called it all night, out in the snow.'],
  house: ['There was a bowl by this door, and a hand that filled it.', 'They still leave a lamp on for you. That is why the light hurts.'],
  under: ['Go quietly. What lives here listens with its feet.', 'I am not afraid of many things. I was afraid down here.'],
  factory: ['All the smoke in the city begins here. So did you.', 'Iron does not hate you. It only does not stop.'],
  harbor: ['We used to come here to count the ships. You gave every one a name.', 'The tide brings everything back in the end. Almost everything.'],
  ship: ['Nobody is steering. I looked.', 'You held on all night. You were always good at holding on.'],
  roofs: ['You were never afraid up here. I was, for both of us.', 'From the last roof you can see the forest. You did not look. I did.'],
  flues: ['They sent you in because you were small. You sang, so I could find you.', 'Once you stopped singing. I made a noise until they pulled you out.'],
  clock: ['The clock stopped at five to twelve. It was snowing.', 'Every hour since then has been that one.'],
  ice: ['You said you would only sit down for a moment.', 'You stopped shivering. I lay down on your feet and stayed.'],
  snow: ['You never had to catch me. I was never running away.', 'I was bringing you home. Good boy.']
};
