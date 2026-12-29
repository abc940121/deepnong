'use strict';
/* 語言：程式裡寫的是中文，這裡把它換成英文。隨時可以切。沒有對到的字會在測試時被記下來。 */
const EN = {
  '多遠': 'How Far', '大約二十分鐘，適合晚上，開聲音': 'About twenty minutes. Best at night, with sound.', '開始': 'Begin', '接著量': 'Continue', '從頭開始': 'Start over', '就這樣': 'That’s it', '繼續': 'Continue',
  '留一句話給下一個人': 'Leave a line for the next person', '接過來': 'Take the thread', '不留話，只接過來': 'No words, just take it', '從頭再量一次': 'Measure it all again', '提示': 'Hint', '聲音開關': 'Sound on or off', '量到哪裡了': 'How far you have measured', '白話說一次': 'In plain words',
  // 抬頭
  '那一團，跟旁邊的星星不一樣。': 'That smudge is not like the stars around it.', '有多遠？': 'How far is it?', '手指按著天空，往上伸。': 'Press on the sky and reach up.', '伸手，搆不到。': 'You reach. Not even close.', '那就從腳下量起。': 'Then start from the ground under your feet.',
  // 地球
  '西元前 240 年 · 夏至正午': '240 BC · noon, midsummer', '埃拉托斯特尼': 'Eratosthenes', '賽伊尼': 'Syene', '亞歷山卓': 'Alexandria',
  '南邊有一口井。這一刻，陽光直直照到井底。': 'In the south there is a well. Right now, sunlight reaches straight to the bottom.', '同一刻，北邊的棍子有影子。': 'At the same moment, a stick in the north has a shadow.',
  '把石頭放在影子的尖端。': 'Put the stone at the tip of the shadow.', '拖那顆紅石頭，放到影子最遠的那一端。': 'Drag the red stone to the far end of the shadow.',
  '太陽很遠，光是一束一束平行下來的。': 'The Sun is far away, so its rays come down parallel.', '這樣的話，棍子就不該有影子。': 'Then the stick should have no shadow at all.', '哪裡錯了？': 'So what is wrong?',
  '畫面裡有兩樣東西可以拉。': 'Two things in this picture can be pulled.', '讓影子長回石頭那裡。': 'Make the shadow grow back to the stone.', '壓一壓地面。': 'Try pressing down on the ground.',
  '太陽很近，地是平的。也說得通。': 'A near Sun and a flat Earth. That works too.', '古代中國有人先假設地是平的，算出太陽離地八萬里。': 'In ancient China, people assumed flat ground and worked out a Sun 80,000 li up.',
  '可是月蝕的時候，地的影子每次都是圓的。': 'But in every lunar eclipse, the Earth’s shadow is round.', '平的東西，投不出每次都圓的影子。': 'A flat thing cannot cast a round shadow every time.', '地是彎的。': 'The ground is curved.',
  '從井走到棍子，五十天。這樣的一段，要幾段才會接回來？': 'From the well to the stick is a fifty-day walk. How many of these until you are back?', '他沒有離開過那根棍子。': 'He never had to leave that stick.',
  // 月亮
  '西元前 150 年 · 羅得島': '150 BC · Rhodes', '喜帕恰斯': 'Hipparchus', '月蝕：地球的影子，走到月亮': 'Lunar eclipse: Earth’s shadow', '日蝕：月亮的影子，走到地球': 'Solar eclipse: Moon’s shadow',
  '月亮走進地球的影子裡。': 'The Moon is moving into the Earth’s shadow.', '影子有多大？': 'How big is that shadow?', '左右拖，讓月亮走。': 'Drag left and right to move the Moon.', '影子只有落在月亮上才看得見。點一下影子的邊，釘住它。': 'The shadow only shows where it falls on the Moon. Tap its edge to pin it.', '三個點就能決定一個圓。三個點離得越開，圓越準。': 'Three points make a circle. The further apart they are, the better the circle.',
  '可是影子不等於地球。': 'But the shadow is not the Earth.', '地球該有多大？': 'How big must the Earth be?', '上下拖，改變地球的大小。': 'Drag up and down to resize the Earth.', '看下面那一格。月亮的影子走了一樣遠，變細了多少？': 'Look at the lower picture. The Moon’s shadow goes just as far. How much does it shrink?', '兩個影子，要瘦得一樣多。': 'Both shadows must shrink by the same amount.',
  '影子沒有變細？可是下面那個，細到只剩一點。': 'It did not shrink? The one below shrank to a point.', '上面的影子，瘦得比下面少。': 'The upper shadow shrinks less than the lower one.', '上面的影子，瘦得比下面多。': 'The upper shadow shrinks more than the lower one.',
  '拿一枚錢，退到剛好遮住月亮。': 'Take a coin. Back away until it just covers the Moon.', '左右拖，讓他往後退。': 'Drag left and right to walk him back.', '錢的邊跟月亮的邊要疊在一起。': 'The edge of the coin should sit on the edge of the Moon.',
  '大半輩子。': 'Most of a lifetime.', '比一輩子還要久一點。': 'A little longer than a lifetime.', '差不多就是一輩子。': 'About one lifetime.',
  // 第谷、克卜勒
  '1576 年 · 汶島': '1576 · island of Hven', '第谷': 'Tycho Brahe', '1605 年 · 布拉格': '1605 · Prague', '克卜勒': 'Kepler', '月亮後面，還有會走的星星。': 'Beyond the Moon there are stars that wander.', '那顆紅的是火星。把尺對準它。': 'The red one is Mars. Point the rule at it.', '按著天空，讓尺指向紅色的星。': 'Press on the sky and aim the rule at the red star.', '一晚，一筆。': 'One night, one mark.',
  '他沒有望遠鏡。望遠鏡還沒發明。': 'He had no telescope. It had not been invented.', '臨終那一晚，他反覆說：': 'On his last night he kept saying:', '別讓我看起來像是白活了。': 'Let me not seem to have lived in vain.',
  '留下來的，是每一晚，火星在哪個方向。': 'What he left: the direction of Mars, night after night.', '只有方向，沒有遠近。': 'Only the direction. Never the distance.', '挑兩個夜晚，畫兩條線。交在一起的地方，就是火星。': 'Pick two nights, draw two lines. Where they cross, there is Mars.', '該隔幾天？': 'How many days apart?',
  '左右拖，改變兩個夜晚隔了幾天。': 'Drag left and right to change the days between.', '挑對了，所有的點會自己排好。': 'When it is right, all the dots fall into line.', '火星自己多久會回到同一個地方？': 'How long does Mars take to come back to the same place?',
  '六百八十七天。火星剛好繞完一圈，回到原地。': '687 days. Mars has gone round once and is back where it was.', '地球沒有。所以他有了兩個站的地方，去看同一個點。': 'The Earth is not. So he had two places to stand and look at one point.',
  '兩千年來，大家都相信天上的路是圓的。': 'For two thousand years, everyone believed the paths in the sky were circles.', '把紅色的圓拖過去，蓋住那些點。': 'Drag the red circle over the dots.', '幾乎完美。': 'Almost perfect.', '只差八角分。月亮寬度的四分之一。': 'Off by eight arcminutes. A quarter of the Moon’s width.',
  '是誰錯了？': 'Who is wrong?', '第谷量錯了': 'Tycho’s marks', '圓錯了': 'The circle', '他量了二十幾年，沒有錯過這麼多。': 'In twenty-some years of measuring, he was never that far off.', '那就把圓壓扁一點點。': 'Then squash the circle, just a little.', '在畫面上往下拖。': 'Drag downward on the picture.',
  '不是圓，是橢圓。': 'Not a circle. An ellipse.', '他後來寫：光是這八分，就帶出了整個天文學的改革。': 'Later he wrote: these eight minutes alone led to a reformation of all astronomy.', '形狀有了。可是這張圖上，沒有一把尺。': 'He had the shape. But the map had no scale.',
  // 哈雷
  '1716 年 · 倫敦': '1716 · London', '哈雷': 'Halley', '金星': 'Venus', '金星偶爾會從太陽前面走過去。': 'Once in a long while, Venus crosses the face of the Sun.', '兩個人，站在地上不同的地方，看見的位置不一樣。': 'Two people in different places on Earth see it cross in different spots.', '這條縫有多寬，就能算出太陽有多遠。': 'The width of that gap tells you how far the Sun is.',
  '他們該站在哪裡？': 'Where should they stand?', '拖地球上的兩個紅點。': 'Drag the two red dots on the Earth.', '縫越寬，越量得準。': 'A wider gap can be measured better.', '離得越遠越好。最好在地球的兩頭。': 'As far apart as possible. Opposite ends of the Earth.', '辦法有了。下一次金星走過太陽，是什麼時候？': 'So there is a way. When is the next crossing?',
  '往左拖，讓時間過去。': 'Drag left to let time pass.', '1761 年。': '1761.', '他寫下這個辦法的時候，快六十歲。他知道自己等不到。': 'He was almost sixty when he wrote it down. He knew he would not see it.', '所以他寫給那時候還活著的人：': 'So he wrote to whoever would be alive then:', '等我們死後，請你們一定要去看。': 'When we are dead, please, go and look.', '願你們一切順利。尤其，不要有雲。': 'I wish you all luck. Above all, no clouds.',
  // 勒讓蒂
  '1761 年 6 月 6 日 · 印度洋上': '6 June 1761 · Indian Ocean', '勒讓蒂': 'Le Gentil', '1769 年 6 月 4 日 · 本地治里': '4 June 1769 · Pondicherry', '他從法國出發，走了一年多。戰爭擋住了港口，船靠不了岸。': 'He left France over a year ago. War has closed the port. The ship cannot land.', '金星正在走過太陽。點一下，把它的位置釘下來。': 'Venus is crossing the Sun now. Tap to pin where it is.',
  '船一直晃。釘下去的，沒有一點能用。': 'The ship never stops rolling. Not one of the marks can be used.', '下一次，在八年後。再下一次，要等一百多年。': 'The next one is in eight years. The one after that, in over a hundred.', '他決定不回家。': 'He decides not to go home.', '他蓋好了觀測台。整個五月，早晨都是晴的。': 'He has built an observatory. All through May, the mornings were clear.', '今天早上，金星會走過太陽。': 'This morning, Venus will cross the Sun.',
  '過去了。': 'It is over.', '那天剩下的時間，天空非常晴朗。': 'For the rest of that day, the sky was perfectly clear.', '他沒有量到。': 'He measured nothing.', '他寫：我走了將近一萬里格，好像只是為了來看一片雲。': 'He wrote: I had come nearly ten thousand leagues, it seemed, only to look at a cloud.',
  // 同一天
  '1769 年 · 同一天': '1769 · the same day', '庫克、格林、赫爾，和很多人': 'Cook, Green, Hell', '挪威最北 · 多雲': 'Norway · cloudy', '大溪地 · 晴': 'Tahiti · clear', '同一天，大溪地整天沒有一片雲。': 'That same day, there was not a cloud over Tahiti.', '挪威最北多雲。可是開頭和結尾，雲開了。': 'The far north of Norway was cloudy. But at the start and at the end, it opened.', '按著，讓金星走過去。': 'Press and hold. Let Venus cross.', '手指按住不放。': 'Keep holding.',
  '兩個人看見的，幾乎是同一條路。': 'The two of them saw almost the same path.', '把兩張疊起來。': 'Lay one over the other.', '這條縫有多寬？': 'How wide is the gap?', '在放大鏡裡上下拖，讓紅線貼住那兩條路的正中間。': 'Drag up and down in the lens until the red lines sit on the two paths.', '縫越窄，太陽就越遠。': 'The narrower the gap, the farther the Sun.', '縫的寬，加上地球的大小，就是太陽的距離。': 'The gap, and the size of the Earth, give you the distance to the Sun.', '克卜勒的那張圖，有尺了。': 'Kepler’s map has its scale.', '哈雷過世，已經二十七年。': 'Halley had been dead for twenty-seven years.',
  // 貝塞爾
  '1838 年 · 柯尼斯堡': '1838 · Königsberg', '貝塞爾': 'Bessel', '（星的搖晃畫大了很多）': '(the wobble is drawn much larger)', '伸出一根手指。閉左眼，再閉右眼，手指會跳。': 'Hold up a finger. Close one eye, then the other. The finger jumps.', '地球繞太陽，一月在這頭，七月在那頭。像兩隻眼睛。': 'In January the Earth is on this side of the Sun, in July on that side. Like two eyes.', '哪一顆星離我們近？': 'Which star is close to us?', '左右拖，讓地球繞著太陽走。': 'Drag left and right to move the Earth around the Sun.', '找一顆跟著一年一起搖的星，點它。': 'Find a star that sways once a year, in step with us. Tap it.', '走掉的不是，搖得比一年慢的也不是。': 'Not one that drifts away, and not one that sways slower than a year.',
  '再轉一圈看看。': 'Go around once more and see.', '它自己在走。走了，就沒有回來。': 'That one is moving by itself. It leaves and does not come back.', '它搖得比一年慢。那不是我們在動，是它在繞別人。': 'It sways slower than a year. That is not us moving. It is circling something else.', '它沒有動。太遠了。': 'It did not move. Too far away.', '天鵝座 61。它跟著我們的一年，搖了一點點。': '61 Cygni. It sways a tiny bit, in step with our year.', '它搖了多寬？': 'How wide does it sway?', '左右拖，讓兩條紅線夾住它走過的寬度。': 'Drag left and right until the red lines hold the width of its path.',
  '宇宙到現在，也才一百三十八億年。': 'The universe itself is only 13.8 billion years old.', '走不到了。': 'You cannot walk there.', '那就問光。': 'So ask the light.', '再遠一點的星，就搖得太小，看不出來了。': 'Any farther, and the sway is too small to see.',
  // 勒維特
  '1908 到 1912 年 · 哈佛天文台': '1908 to 1912 · Harvard', '勒維特': 'Leavitt', '底片 甲': 'Plate A', '底片 乙': 'Plate B', '亮': 'bright', '暗': 'dim', '快': 'fast', '慢': 'slow', '望遠鏡不歸她用。她的工作，是看別人拍回來的玻璃底片。': 'The telescope was not hers to use. Her job was to study glass plates that others had taken.', '同一片天，兩個晚上。有五顆不一樣。': 'The same sky, two nights. Five stars are different.', '兩張底片會自己輪流換。找會變大變小的黑點，點它。': 'The two plates take turns. Find the dots that grow and shrink, and tap them.', '這種星會一明一暗，像在呼吸。她找出了兩千多顆。': 'These stars brighten and fade, as if breathing. She found more than two thousand.',
  '這是其中一顆，兩個月的明暗。把紅線拉到跟它同一個節奏。': 'Here is one of them, over two months. Pull the red line into its rhythm.', '左右拖，把紅線拉長或壓緊。': 'Drag left and right to stretch or squeeze the red line.', '讓每一個尖端都疊在一起。': 'Make every peak line up.', '再一顆，亮一點的。': 'Another. A brighter one.', '再一顆。': 'One more.', '下一顆更亮，還沒有人量過它的節奏。': 'The next is brighter still. No one has timed it yet.', '再一顆。它會落在哪裡？': 'One more. Where will it land?', '先猜。它會落在哪裡？': 'Guess first. Where will it land?', '左右拖紅點。': 'Drag the red dot left and right.', '看前面三顆排成什麼樣子。': 'Look at how the first three line up.',
  '還沒看，你就知道了。': 'You knew before you looked.', '差了一些。越亮的，跳得越慢。': 'A little off. The brighter they are, the slower they beat.', '有一顆不在這片雲裡。是哪一顆？': 'One of these is not in this cloud of stars. Which one?', '點那顆不合群的。': 'Tap the one that does not belong.', '它看起來亮，只是因為離我們近。': 'It only looks bright because it is close to us.', '其他的都在同一片雲裡，離我們一樣遠。所以誰看起來亮，誰就真的亮。': 'The rest are all in one cloud, all equally far. So the ones that look bright really are bright.', '把這條線畫出來。': 'Draw the line.', '拖線的兩端，讓它穿過所有的點。': 'Drag both ends until it runs through all the dots.',
  '看它跳得多慢，就知道它其實有多亮。': 'See how slowly it beats, and you know how bright it really is.', '從此，天上每一顆這樣的星，都是一把尺。': 'From then on, every star of this kind was a ruler in the sky.', '可是拿著這把尺去量宇宙的人，不是她。': 'But the one who took that ruler to the universe was not her.',
  // 哈伯
  '1923 年 10 月 · 威爾遜山': '1923 · Mount Wilson', '哈伯': 'Hubble', '甲': 'Plate 1', '乙': 'Plate 2', '丙': 'Plate 3', '一開始抬頭看見的，就是這一團。': 'This is the smudge you saw when you first looked up.', '有人說它是銀河裡的一團氣。有人說，它是另一個銀河。': 'Some said it was a cloud of gas in the Milky Way. Some said it was another galaxy.', '他圈了三顆，寫上 N。新星，亮一次就不見了。': 'He marked three stars with an N, for nova: they flare once and are gone.', '三個晚上。有一顆，不是新星。': 'Three nights. One of them is not a nova.', '底片會自己輪流換。': 'The plates take turns by themselves.', '新星只出現一次。哪一顆每一晚都在？點它。': 'A nova shows only once. Which one is there every night? Tap it.', '它只出現了一晚。': 'That one was there for only one night.',
  '是會呼吸的那一種。': 'It is the breathing kind.', '找出它的節奏。': 'Find its rhythm.', '三十一天。非常慢。': 'Thirty-one days. Very slow.', '她的線說：跳得這麼慢，它其實比太陽亮幾千倍。': 'Her line says: a star this slow is really thousands of times brighter than the Sun.', '可是在底片上，它只是勉強看得見的一點。': 'Yet on the plate, it is a dot you can barely see.', '要把這盞燈推到多遠，才會變得那麼暗？': 'How far must you push this lamp before it looks that dim?', '往上推，把燈推遠。': 'Push up to send the lamp away.', '讓燈縮到跟紅圈一樣大。': 'Shrink the lamp until it fits the red ring.', '不用怕太遠。': 'Do not be afraid of too far.',
  '這裡是銀河的邊。': 'This is the edge of the Milky Way.', '出來了。燈還是太亮。': 'You are outside. The lamp is still too bright.', '還是太亮。': 'Still too bright.', '它不在銀河裡。': 'It is not in the Milky Way.', '它是另一個銀河。': 'It is another galaxy.', '他當年算出九十萬。差了很多，但方向是對的。後來的人接著改。': 'He got 900,000. A long way off, but the right direction. Others kept correcting it.', '現在量到的，是兩百五十萬。': 'Today’s measurement: two and a half million.',
  // 最後
  '西元前 240': '240 BC', '西元前 150': '150 BC', '用一根棍子的影子，量出地球。': 'Measured the Earth with the shadow of a stick.', '用地球的影子，量出月亮。': 'Measured the Moon with the shadow of the Earth.', '沒有望遠鏡，記了二十幾年火星。': 'No telescope. Twenty-some years of Mars.', '相信第谷沒有量錯，放棄了圓。': 'Trusted Tycho’s marks, and gave up the circle.', '把辦法寫給他見不到的人。': 'Wrote the method down for people he would never meet.', '等了八年。那天早上，有雲。': 'Waited eight years. That morning, there were clouds.', '庫克、格林、赫爾': 'Cook, Green, Hell', '站在地球的兩頭，量出太陽。': 'Stood at two ends of the Earth and measured the Sun.', '看見一顆星，跟著我們的一年搖。': 'Saw a star sway in step with our year.', '在別人的底片上，找到量宇宙的尺。': 'Found the ruler of the universe on other people’s plates.', '拿她的尺，量到了銀河外面。': 'Took her ruler and measured past the Milky Way.',
  '他們大多沒有見過面。': 'Most of them never met.', '每個人都只量了一段，然後停下來。': 'Each of them measured one stretch, and then stopped.', '沒有量到的那個人，也在線上。': 'The one who measured nothing is on the line too.', '把線往前推的，一直是下一個人。': 'It was always the next person who carried it on.', '今天，也接一段？': 'Take up another stretch today?', '線還沒有到頭。': 'The line has not reached the end.', '我也只做到這裡。': 'This is as far as I got, too.', '接下來是你。': 'You are next.', '（點一個人，看他留下什麼）': '(tap someone to see what they left)', '你': 'You', '沒有留話。只是把線接過來。': 'No words. Just took up the thread.',
  // 白話
  '像切披薩。': 'Like slices of a pizza.', '量一片的邊有多長，再數幾片能拼成一圈，就知道整圈多長。': 'Measure the crust of one slice, count how many slices make the whole, and you know the length all the way around.', '太陽很遠，照到兩個城市的光是平行的。一邊有影子，一邊沒有，代表兩邊的地面朝著不同方向，所以地是彎的。兩個城市之間，就是其中一片。': 'The Sun is so far away that its light reaches both cities in parallel. One has a shadow and the other does not, so the ground must face different ways: it is curved. The stretch between the two cities is one slice.',
  '像看遠處的人。': 'Like someone standing far away.', '知道他有多高，再看他看起來多小，就知道他站多遠。': 'If you know how tall they are, how small they look tells you how far away they stand.', '地球的影子蓋過月亮，讓你知道月亮大約是地球的幾分之一。再用一枚錢剛好遮住它，就知道它有多遠。': 'The Earth’s shadow on the Moon told you how big the Moon is next to the Earth. A coin that just covered it told you how far away it is.',
  '像一張沒有比例尺的地圖。': 'Like a map with no scale.', '每條路的形狀都對，但不知道一格是幾公里。': 'Every road has the right shape, but you do not know how many kilometres one square is.', '從兩個地方看同一個東西，兩條視線交叉的點，就是它的位置。火星每 687 天回到原地，地球那時在別的地方，剛好湊成兩個位置。': 'Look at one thing from two places, and it sits where the two lines of sight cross. Mars returns to the same spot every 687 days. The Earth is somewhere else by then, and that gives you the two places.',
  '像兩個人看同一根柱子。': 'Like two people looking at one pillar.', '坐的位置不同，柱子擋住的背景就不同。': 'From different seats, it hides different parts of the background.', '柱子是金星，背景是太陽。兩個人看到的位置差多少，能換算出距離。哈雷想出了辦法，但那一天要等到他過世以後。': 'The pillar is Venus and the background is the Sun. How far apart the two views are gives you the distance. Halley found the way, but the day itself would come after his death.',
  '他要做的，就是哈雷說的那件事。': 'He was trying to do what Halley asked.', '記下金星從太陽前面走過的那條線。': 'Record the line Venus draws across the Sun.', '這種事一次錯過，要等八年。再錯過，要等一百多年。他兩次都到了，兩次都沒有量成。': 'Miss it once, and you wait eight years. Miss it again, and you wait more than a hundred. He was there both times, and both times he could not measure it.',
  '那張地圖，終於有比例尺了。': 'The map finally has a scale.', '只要量出一段真的距離，其他每一段就都知道了。': 'Once you have one real distance, you have all the others.', '兩個人站在地球兩頭，看到金星走過的線差了一點點。用這條縫，加上地球的大小，就算出太陽有多遠。': 'From two ends of the Earth, the path of Venus looked very slightly different. That gap, together with the size of the Earth, gives the distance to the Sun.',
  '像輪流閉左眼和右眼。': 'Like closing one eye, then the other.', '眼前的手指會跳，越近的東西跳得越多。': 'Your finger jumps, and the closer it is, the more it jumps.', '地球半年後跑到太陽的另一邊，就像換了一隻眼睛。兩隻眼睛隔多寬，上一段已經量到了。星星跳了多少，也看到了，就能算出它多遠。': 'Half a year later the Earth is on the other side of the Sun, as if you had switched eyes. You already measured how far apart the eyes are. Now you have seen how much the star jumps, so you can work out how far it is.',
  '像夜裡看到一盞燈。': 'Like seeing a lamp at night.', '看起來暗，可能是小燈在近處，也可能是大燈在遠處。': 'If it looks dim, it may be a small lamp nearby or a big lamp far away.', '要是知道它是幾瓦，就能算出多遠。她發現有一種星，閃得越慢，燈就越大。閃的節奏，等於寫在星星上的瓦數。': 'If you knew its wattage, you could work out the distance. She found a kind of star where slower blinking means a bigger lamp. The rhythm is the wattage, written on the star.',
  '一盞很大的燈，看起來卻很暗。': 'A very big lamp that looks very dim.', '那它一定非常遠。': 'Then it must be very far away.', '那團光裡有一顆會閃的星。閃得很慢，所以是大燈；在底片上卻快看不見。算出來的距離，遠到銀河外面，所以那一團是另一個銀河。': 'There is a blinking star inside that smudge. It blinks slowly, so it is a big lamp, yet on the plate it is almost invisible. The distance comes out far beyond the Milky Way, so the smudge is another galaxy.',
  '地球': 'Earth', '月亮': 'Moon', '太陽': 'Sun', '星星': 'Star', '那團光': 'The smudge'
};
/* 「1,070 萬」→「10.7 million」 */
function big(s) { const m = /^([\d.,]+)\s*([億萬]?)$/.exec(s.trim()); if (!m) return s; const n = parseFloat(m[1].replace(/,/g, '')) * (m[2] === '億' ? 1e8 : m[2] === '萬' ? 1e4 : 1), f = v => Number(v.toPrecision(3)).toLocaleString('en-US'); return n >= 1e12 ? f(n / 1e12) + ' trillion' : n >= 1e9 ? f(n / 1e9) + ' billion' : n >= 1e6 ? f(n / 1e6) + ' million' : f(n); }
const offEN = s => s === '幾乎沒有偏' ? 'almost exactly right' : s.replace(/^多了 (\d+)%$/, '$1% too much').replace(/^少了 (\d+)%$/, '$1% too little');
const PAT = [
  [/^(\d+) 段。繞地球一圈，要走 ([\d.]+) 年。$/, (a, b) => `${a} stretches. Once around the Earth is a walk of ${b} years.`],
  [/^影子的寬，是月亮的 ([\d.]+) 倍。$/, a => `The shadow is ${a} Moons wide.`],
  [/^地球，是 ([\d.]+) 個月亮寬。$/, a => `The Earth is ${a} Moons wide.`],
  [/^(\d+) 枚錢遠$/, a => `${a} coins away`],
  [/^錢有多寬，就退了 (\d+) 倍遠。月亮也一樣。$/, a => `You backed off ${a} times the width of the coin. The Moon is ${a} of its own widths away.`],
  [/^走到月亮，要 (\d+) 年。$/, a => `Walking to the Moon would take ${a} years.`],
  [/^兩個夜晚，隔 (\d+) 天$/, a => `${a} days apart`],
  [/^走到太陽，要 (.+)年。$/, a => `Walking to the Sun would take ${big(a)} years.`],
  [/^第 (\d+) 年$/, a => `Year ${a}`],
  [/^知道太陽多遠，就知道它多遠。走路要 (.+)年。$/, a => `Know the Sun’s distance, and you know the star’s. On foot: ${big(a)} years.`],
  [/^光從那裡出發，走 ([\d.]+) 年，剛好走進他的眼睛。$/, a => `Light leaves there, travels ${a} years, and falls into his eye.`],
  [/^你量到的：(.+)光年。$/, a => `Your measurement: ${big(a)} light-years.`],
  [/^([\d.,]+\s*[億萬]?)光年$/, a => `${big(a)} light-years`],
  [/^(.+)\n你替(.+?)量的這一段，(.+)。$/, (a, b, d) => `${tr(a)}\nThe stretch you measured for ${b === '她' ? 'her' : b === '他' ? 'him' : 'them'}: ${offEN(d)}.`]
];
const LKEY = 'dn.lang';                                      // 跟 deepnong.com 其他頁共用
let LANG = (() => {
  const q = /[?&]lang=(zh|en)/.exec(location.search); if (q) return q[1];
  try { const s = localStorage.getItem(LKEY); if (s) return s === 'zh' ? 'zh' : 'en'; } catch (e) { /* 沒有儲存空間 */ }
  return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
})();
const missed = new Set();
function tr(s) {
  if (LANG === 'zh' || !s) return s; const d = EN[s]; if (d) return d;
  for (const [re, f] of PAT) { const m = re.exec(s); if (m) return f(...m.slice(1)); }
  if (/[\u3400-\u9fff]/.test(s)) missed.add(s); return s;
}
/* 把字放進元素，記住原文，切換語言時可以重畫 */
function put(el, s) { el.dataset.t = s; el.textContent = tr(s); }
function drawLang() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-Hant' : 'en'; document.title = LANG === 'zh' ? '多遠' : 'How Far';
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = tr(e.dataset.t);
  for (const e of document.querySelectorAll('[data-a]')) { e.setAttribute('aria-label', tr(e.dataset.a)); if (e.placeholder) e.placeholder = tr(e.dataset.a); }
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
  const f = document.getElementById('lang'); if (f) { f.textContent = LANG === 'zh' ? 'EN' : '中'; f.setAttribute('aria-label', LANG === 'zh' ? 'Switch to English' : '切換成中文'); f.lang = LANG === 'zh' ? 'en' : 'zh-Hant'; }
}
function setLang(l) { LANG = l; try { localStorage.setItem(LKEY, l); } catch (e) { /* 不能存也能切 */ } drawLang(); }
