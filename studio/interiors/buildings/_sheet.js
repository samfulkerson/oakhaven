// every piece in the kit, labelled, to look at before you draw: python3 studio/interiors/build.py _sheet --look, then open /tmp/interiors/_sheet/s0.png
globalThis.BUILDING = {
  id: '_sheet', W: 448, H: 320, floors: ['s0', 's1'], from: { s0: [224, 300], s1: [224, 300] }, say: { s0: {}, s1: {} },
  draw(fl) {
/*KIT*/
  if (fl === 1) {      // the second sheet: what the port and forest buildings added
    floor('planks', 'oak', 8, 28, 432, 284); shell(); face(8, 6, 432, 22, wall('plaster', 'sand'));
    const m = (s, X, Y) => TC(s, X, Y, '#f0e8d0');
    kLocker(20, 50, 3, '#4a6a5a', 1); m('LOCKER', 38, 92); kCot(80, 50); m('COT', 89, 92); kRadio(120, 60); m('RADIO', 148, 92); kStove(200, 40); m('STOVE', 212, 92); kBarrel(250, 50, '#7a5230', 1); m('BARREL', 257, 92); kHang(280, 32, 60, 'fish'); m('HANG FISH', 310, 58); kHang(350, 32, 60, 'meat'); m('HANG MEAT', 380, 58); kMap(20, 8, 50, 18, 'sea'); kMap(90, 8, 50, 18, 'land'); kKeys(160, 9);
    return done(); }
  tile(8, 28, 432, 284, '#b4beba', '#a2aea9', 10); shell(); face(8, 6, 216, 22, '#c8d2cc', '#5a8a86'); face(224, 6, 216, 22, '#d8d2bc', '#7a5a3a'); sgn('SGN', 40, 10); pict(70, 9, 16, 11, sea); pict(92, 9, 16, 11, hills); sconce(120, 10); strip(140, 9); strip(170, 9, 0);
  const n = (s, X, Y) => TC(s, X, Y, '#20303a');
  hb(20, 40); n('HB', 28, 72); hb(56, 40, '#c0a0a8', { iv: 1, mon: 1 }); n('HB IV MON', 64, 72); bed(100, 44, '#8a4a3a'); n('BED', 106, 72); curtain(124, 42, 26); n('CURTAIN', 137, 72); curtV(166, 38, 32); n('CURTV', 168, 74); gurney(186, 52, 1); n('GURNEY', 200, 72); wheelch(230, 52); n('WHEELCH', 236, 72); plant(262, 48); plant(280, 48, 1); n('PLANT', 276, 72); lantern(306, 58); n('LANTERN', 308, 72); crate(334, 56); sack(350, 60); n('CRATE SACK', 346, 72); chair(384, 58); n('CHAIR', 387, 72); R(404, 60, 9, 1, '#8a9094'); pc(404, 66, 1); n('PC', 409, 72);
  counter(16, 100, 60); n('COUNTER', 46, 122); meds(90, 88, 40, 28, 5); n('MEDS', 110, 122); cab(144, 88, 26, 28, '#8a98a0'); n('CAB', 157, 122); vend(186, 90, '#b8302a'); n('VEND', 194, 122); seats(214, 104, 4); n('SEATS', 232, 122); books(264, 86, 40, 30, 3); n('BOOKS', 284, 122); caseG(318, 94, 34, 22, () => { }); n('CASEG', 335, 122); rug(368, 92, 50, 26, '#7a3a34', '#c8a23a'); n('RUG', 393, 122);
  stairs(392, 1, 40); n('STAIRS', 374, 32); col(90, 190); n('COL', 90, 196); rope(110, 152, 186); n('ROPE', 131, 196); wood(170, 140, 60, 46); n('WOOD', 200, 192); tile(244, 140, 60, 46, '#cfc49e', '#7f917c'); n('TILE', 274, 192); tile(318, 140, 60, 46, '#4e5254', '#464a4c', 16); n('TILE 16', 348, 192); plaq(396, 160); n('PLAQ', 400, 172);
  hwall(212, [[8, 120], [160, 280]], '#ccd6d0', '#5a8a86'); gapV(128, 32, 212, '#b4beba', '#a2aea9'); vwall(300, 212, 60); n('HWALL WITH A GAPV', 90, 244); paper(20, 256, 80, 20, 14, 3); n('PAPER', 60, 282); grime(120, 252, 80, 26, 6, 4); n('GRIME', 160, 282); drag(220, 258, 280, 272); n('DRAG', 250, 282);
  return done(); } };
