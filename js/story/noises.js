// Sounds that belong to a line of the story and to nothing else in the code: what the words say can be heard. The same idea as gestures.js, for the ear.
// [the line, [sound, how loud = 1, seconds after the line begins = 0, pitch = 1], ...]. Read on before one is due and it is not played. What is moved by a stage direction makes its noise there, not here;
// and where the story is quiet on purpose there is nothing here either. tests/audio.test.mjs says so when a pattern fits no line any more, or a sound does not exist.
export const NOISES = [
  // chapter one
  [/^The lighthouse on Gannet.s Rest went dark/, ['lamp_fail', 0.45, 0.6]], [/^At twenty past, your ship/, ['thunder', 0.5], ['hull', 0.9, 0.7], ['bark_crack', 0.9, 1.5, 0.6], ['splash', 0.8, 1.9]],
  [/^Eleven big waves pushed you/, ['wave', 0.8], ['wave', 0.9, 1.7, 0.85]], [/^The twelfth was small and gentle/, ['wave', 0.3, 0.3, 1.25]], [/^The next thing you knew, somebody was poking/, ['thump', 0.5, 0.9, 1.3], ['thump', 0.6, 1.5, 1.3]],
  [/^Under the cloak is a page/, ['paper', 1, 0.2]], [/^The door is barred/, ['knock'], ['setdown', 0.5, 1, 0.7]], [/^The bar lifts and the door opens/, ['lever', 0.5], ['door_open', 1, 0.6, 0.8]], [/^She cuts the eighth/, ['carve', 0.8]],
  [/^She rings it, once\. Out at sea/, ['bell'], ['wave', 0.3, 1.5, 1.2]], [/^Halcyr folds her wings\. The glass/, ['moth_wing', 0.8], ['snowfall', 0.6, 0.8]], [/^Halcyr settles her wings/, ['moth_wing', 0.6]],
  // chapter two
  [/^She jumps on\. The board leaves/, ['board_on', 0.7], ['board_bail', 0.5, 0.7]], [/^One stand is empty|One stand is empty, and Posy.s mirror/, ['mirror', 0.8, 0.6]], [/^The order book is as thick|^You take the book with you/, ['paper']],
  [/^You lift the lid\. A little paper kite/, ['crate', 0.6, 0, 1.25]], [/^It winds its string round your wrist/, ['knot', 0.9, 0.3], ['knot', 0.7, 1, 1.2]],
  [/^Twenty-two children, who have never/, ['splash', 0.5, 0.6, 1.3], ['splash', 0.4, 1.1, 1.5], ['splash', 0.35, 1.7, 1.2]], [/^The old boat creaks\. It lifts/, ['hull', 0.9], ['splash', 0.3, 1.8, 0.8]], [/^And far out, where the sky stops, somebody gets up/, ['wave', 0.6, 0, 0.6]],
  [/^The glove crosses out the lamp/, ['quill', 0.7], ['quill', 0.7, 1.7]], [/^Then it turns to a clean page/, ['paper', 0.9], ['quill', 0.8, 0.8]],
  // chapter three
  [/^Somebody whistles at you\. There/, ['whistle']], [/^You put the grey envelope on the counter/, ['papers', 0.5]], [/^And far away, at the front, somebody is shouting/, ['knock', 0.22, 0.2, 1.2], ['knock', 0.2, 1.1, 1.25]], [/^She reaches inside her raincoat/, ['papers', 0.5, 0.5]], [/^You put your money in the tin/, ['coin', 0.9, 0.2]],
  [/^He looks at the book, and then at you\. He puts/, ['pole', 0.35, 1.5, 1.5]], [/^She hits him on the arm/, ['thump', 0.9, 0.35]], [/^She hits him\. But not very hard/, ['thump', 0.5, 0.35]], [/^Far below, a door shuts/, ['teacup', 0.35, 1], ['teacup', 0.3, 1.6, 1.1]],
  [/^For a moment she looks quite lost/, ['clink', 0.8, 1.5]], [/^Ottoline puts her long pole across/, ['pole', 0.8, 0.2]], [/^It has three antlers/, ['flame', 0.5, 0.9, 1.3], ['flame', 0.45, 1.7, 1.6]], [/^Candelhart goes down on his knees/, ['thump', 1, 0.2, 0.5], ['step_wax', 1, 0.35, 0.5]],
  [/^He puts his head down on it/, ['thump', 0.6]], [/^And down below, the windows start to go dark/, ['snuff', 0.3, 0.5], ['snuff', 0.26, 1.3, 0.9], ['snuff', 0.22, 1.9, 1.1]], [/^He stamps your ticket: “SEEN”/, ['page_tear', 0.45, 1.7]], [/^Everybody cheers\. Juno doesn/, ['clap', 0.9]],
  [/^A small woman in grey gloves puts the kettle on/, ['teacup', 0.7, 0.9], ['teacup', 0.7, 1.6, 0.95], ['teacup', 0.7, 2.3, 1.05]], [/^Then she opens an envelope, and takes/, ['papers', 0.8]], [/^She folds it, once\. Then she takes out/, ['papers', 0.5]],
  [/^You know which stair creaks/, ['hull', 0.35, 0.2, 1.5]], [/^On the last day there.s no sky in front/, ['thunder', 0.35, 0.5, 0.8]],
  // chapter four
  [/^The Long Storm picks up the Patient Anne/, ['hull', 0.9, 0.3]], [/^The planks come apart, one by one/, ['hull', 0.5, 0, 1.3], ['setdown', 0.35, 0.9, 1.3], ['setdown', 0.3, 1.6, 1.5], ['setdown', 0.25, 2.2, 1.7]], [/^She.s kicking the side of the ship/, ['kick', 0.9, 0.2]],
  [/^She gets some medicine out of her bag/, ['clink', 1, 0.5]], [/^A big piece of moss falls off his head/, ['thump', 0.5, 0.2, 0.8]], [/^Halcyr folds her wings\. Then she walks/, ['moth_wing', 0.8]], [/^Behind her, the light in the old lighthouse sinks/, ['storm_face', 0.22]],
  [/^She hits you on the arm/, ['thump', 0.9, 0.35]], [/^Something enormous flops down by/, ['thump', 0.8, 0.4, 0.5]], [/^A pin falls out of Posy.s coat/, ['clink', 0.35, 0.1, 1.7]], [/^There.s a small noise\. The Registrar has sat/, ['thump', 0.5]],
  [/^The wind turns them over, one by one/, ['pages', 0.7, 0.2], ['pages', 0.5, 1.6]], [/^And on the fifth morning, there.s a noise like/, ['ice_break', 0.4, 0.3, 1.2], ['ice_crack', 0.6, 0.9], ['ice_break', 0.35, 1.5, 1.35]],
  // chapter five
  [/^You take one step\. The ice cracks/, ['step_ice'], ['ice_crack', 0.7, 0.5]], [/^Sunniva starts to laugh/, ['laugh', 0.8, 0.3, 1.1]], [/^It.s a very big jar, and it.s heavy/, ['jar_shut', 0.8, 0, 0.6]],
  [/^A hand puts down a penny/, ['coin', 0.8, 0.2, 0.6]],
  // chapter six
  [/^He gives it a little shake\. Something in there/, ['spoons', 0.35, 0.4], ['spoons', 0.2, 1.8, 1.2]], [/^She puts it up\. It.s the reddest thing/, ['kite_close', 0.6]], [/^They come down all over her, and you/, ['papers', 0.5, 0.3]], [/^She has to get out her handkerchief/, ['hanky', 0.6, 0.6, 1.5]],
  [/^He sits down\. It.s the first time in eleven years/, ['clap', 1, 0.4]], [/^She sits down, and she laughs\. It sounds like/, ['step_leaves', 1, 0.3], ['step_leaves', 0.9, 0.46, 1.1], ['step_leaves', 0.8, 0.62], ['step_leaves', 0.6, 0.8, 1.1]], [/^A penny goes down on the counter/, ['coin', 1, 0.2, 0.6]],
];
export const noisesFor = (text) => NOISES.find(([re]) => re.test(text || ''))?.slice(1) || [];
