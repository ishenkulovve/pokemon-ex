1. Селекторы элементов интерфейса:

Кнопка 'Дикие покемоны' - вот его html

когда режим дикие покемоны выключен

<div class="button btnSwitchWilds withtext" title="Дикие монстры"><span class="icon icomoon icon-ball-active"></span>Дикие монстры</div>
когда режим дикие покемоны включен
<div class="button btnSwitchWilds withtext pressed" title="Дикие монстры"><span class="icon icomoon icon-ball-active"></span>Дикие монстры</div>

Кнопки атак в бою - какие селекторы? Есть ли классы типа .attack-1, .attack-button и т.д.?
Вот html всех атак

<div class="moves"><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/12.png" class="typ"><div class="stab">ST</div></div><div class="divMoveInfo clickable"><div class="divMoveTitle category1">Джекпот</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">13/20</div></div></div></div></div><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/12.png" class="typ"><div class="stab">ST</div></div><div class="divMoveInfo clickable"><div class="divMoveTitle category1">Рассекающий удар</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">20/20</div></div></div></div></div><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/2.png" class="typ"></div><div class="divMoveInfo clickable"><div class="divMoveTitle category1">Укус</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">25/25</div></div></div></div></div><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/2.png" class="typ"></div><div class="divMoveInfo clickable"><div class="divMoveTitle category3">Насмешка</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">20/20</div></div></div></div></div></div>

атаки могут быть разные, не заточивайся на названиях атак такие как рассекающий удар или похожее, работай чисто с классами или id
moves это родительский div и там дальше уже 4 атаки в дивах moveBox

Счетчик PP - где отображается? Например "15/20 PP" - в каком элементе?
я уже скинул родительский html он чуть выше но находится в вот в этом
divMoveParams

Кнопка/ссылка на Монстрцентр - как выглядит и где находится?
Давай это сделаем отдельным запросом и функцией так как там нужно переходить по локациям скажем мы сейчас на локации N и нужно от туда идти на локацию A после на локацию B и только потом в монстрцентр и там уже нажимать на кнопки лечить монстров -> лечить всех

Как определить что идет бой? Появляется специальный экран/модальное окно?
Да, появляется отдельный html dom код
Когда нападает покемон он выглядит вот так

<div id="divFightH"><div class="poke pokemonBoxCard pokemonBoxFight minimized" data-p-id="-590767"><div class="minicardContainer"><div class="minicard"><div class="rank txtgray2 "><span></span></div><div class="image"><img src="//img.league17.ru/pub/mnst/norm/full/015.png"></div><div class="boxleft antioverlaybug"><img src="//img.league17.ru/pub/balls/slots/0.png" class="ball clickable"><div class="typ" style="visibility: visible;"><img src="//img.league17.ru/pub/typs/s/1.png" class="typ"><img src="//img.league17.ru/pub/typs/s/13.png" class="typ"></div><div class="lvl">20</div></div><div class="boxright"><div class="icons antioverlaybug"></div><div class="icons2 antioverlaybug"><span class="icon icomoon icon-star-fill starter" style="display: none;"></span></div><div class="items antioverlaybug"></div></div><div class="bars"><div class="progressbar barHP max"><div style="width: 100%;"></div></div><div class="progressbar barEXP"><div style="width: 0%;"></div></div></div></div></div><div class="maincardContainer"><div class="title"><div class="name">Москилл</div><span class="icon icomoon icon-sex-2 gender"></span></div></div></div><div class="trainerwild"><span class="title">Дикий монстр</span><div class="wildinfo"><span class="icon icomoon icon-ball greennumber"></span></div></div></div>

а когда бой не идет он выглядит вот так

<div id="divFightH"><div class="pokemonBoxDummy"></div><div class="trainerwild"><span class="title">Дикий монстр</span></div></div>

Есть ли индикатор активности режима "Дикие покемоны"?
да добавляется класс pressed для кнопки дикие покемоны

<div class="button btnSwitchWilds withtext pressed" title="Дикие монстры"><span class="icon icomoon icon-ball-active"></span>Дикие монстры</div>

После лечения в центре - как вернуться на предыдущую локацию?
Давай это сделаем тоже отдельной функцией чуть позже

На каком сайте работает игра? (для настройки matches в manifest)
https://game.league17.ru/
вот на этом

Сколько обычно времени проходит между атаками в бою?
точно не уверен, но ты можешь добавить тайм аут чтобы не было подозрений что это играет бот от 0.5 секунд до 2 секунд

Есть ли анимации которые нужно дождаться?

да, к moves добавляется еще один класс, но я не успел посмотреть какой именно
но я знаю что к moves добавляется класс

<div class="moves"><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/12.png" class="typ"><div class="stab">ST</div></div><div class="divMoveInfo clickable"><div class="divMoveTitle category1">Джекпот</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">13/20</div></div></div></div></div><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/12.png" class="typ"><div class="stab">ST</div></div><div class="divMoveInfo clickable"><div class="divMoveTitle category1">Рассекающий удар</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">20/20</div></div></div></div></div><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/2.png" class="typ"></div><div class="divMoveInfo clickable"><div class="divMoveTitle category1">Укус</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">25/25</div></div></div></div></div><div class="moveBox"><div class="divMove"><div class="divMoveTyp"><img src="//img.league17.ru/pub/typs/s/2.png" class="typ"></div><div class="divMoveInfo clickable"><div class="divMoveTitle category3">Насмешка</div><div class="divMoveFooter"><div class="divMoveIcons"></div><div class="divMoveParams">20/20</div></div></div></div></div></div>

и вместо списка атак появляется загрузчик, так же после победы появляется алерты
вот такой вот html

<div id="divAlerten"><div class="alerten poke"><div class="divIcon"><span class="intextpoke sp015 nodex"><img class="pk" src="//img.league17.ru/pub/mnst/norm/minim/015.gif"> </span></div><div class="divContainer"><div class="divDat txtgray"></div><div class="button  close justicon"><span class="icon icomoon icon-x"></span></div><div class="divContent"><div><div class="wild"><span class="intextpoke sp015" onclick="Exp.Dex_poke('15', 0, 0)">Москилл</span> проиграл.</div><div class="drop"><span class="icon icomoon icon-plus color-green"></span><div class="item titled size-mini"><img src="//img.league17.ru/pub/items/tiny/1.png"><div class="infos"><div class="extra"></div><div class="amount">271</div></div><div class="title">Кредит <b>x271</b></div></div></div></div></div></div></div><div class="alerten getting plus"><div class="divIcon"></div><div class="divContainer"><div class="divDat txtgray"></div><div class="button  close justicon"><span class="icon icomoon icon-x"></span></div><div class="divContent"><div><div class="item titled size-middle"><img src="//img.league17.ru/pub/items/tiny/1.png"><div class="infos"><div class="extra"></div><div class="amount">61</div></div><div class="title">Кредит <b>x61</b></div></div><br></div></div></div></div></div>
в разных количествах, то есть то что я тебе скинул это родительский div и там в данной ситуации было 2 алерта
Это означает что бой успешно закончен и я получил некоторые предметы, кстати нужно делать список и считать сколько предметов я получил за все время включения автобоя и с каких покемонов
то есть сделать таблицу типа
Покемон.    Кредиты.   Предметы
Москилл.    10000.     и тут уже список предметов которые падали

Как выглядит победа в бою? Исчезает экран боя?

да, исчезает dom который появлялся когда нападет дикий покемон
