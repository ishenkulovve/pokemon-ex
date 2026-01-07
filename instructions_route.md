ЭТО ИНСТРУКЦИЯ ПО ROUD MAP ВНУТРИ ИГРЫ ПРО МОНСТРОВ
ТУТ БУДУТ СЕЛЕКТОРЫ и ID локаций и как можно на них попасть

1. Как понять на какой ты локации?
<div id="divLocTitle" class="locbadge region1 danger">
                                    <div id="divLocTitleText">Безлюдная дорога</div>
                                    <div id="divLocTitleOccupancy" style=""><div class="clantiny" style="background-image: url(&quot;//img.league17.ru/dyn/clans/560m.png&quot;);"></div></div>
                                    <div id="divLocTitleConds" style="display: none;"></div>
                                </div>

вот это html где написано на какой ты локации, текующая локация в этом html это 'Безлюдная дорога'

вот тебе пока что начинающие селекторы

Олстон - <div class="button withtext" id="btnGo33">Олстон</div>
Горный Перевал - <div class="button withtext" id="btnGo32">Горный перевал</div>
Монстрцентр в Олстоне - <div class="button withtext" id="btnGo35">Монстроцентр</div>
Заросшая тропа - <div class="button withtext" id="btnGo41">Заросшая тропа</div>
Безлюдная дорога - <div class="button withtext" id="btnGo42">Безлюдная дорога</div>

и еще напишу сюда инструкцию как лечить монстров когда попадаешь в монстрцентр

1. Когда попадаешь в монстр центр нужно нажать на эту кнопку
<div class="button pc btnLocHeal withtext"><span class="icon icomoon icon-heal"></span>Лечение монстров</div>

2. После нажатия появляется еще один popup
<div class="divElements" style=""><div class="divElement clickable menuHealAll hovered"><div class="icon icomoon icon-heal" style=""></div><div class="text"><div><div class="title">Лечить всех</div><div class="price"><span>19 кр.</span></div></div></div></div><div class="hr"></div><div class="divElement clickable hovered"><div class="icon icomoon" style="display: none;"></div><div class="text"><div class="poke pokemonBoxTiny size0" data-p-id="23295158"><img class="image" src="//img.league17.ru/pub/mnst/norm/minim/052.gif"><div class="name ">Мукун</div><div class="shorts"><span class="icon icomoon icon-sex-2 gender"></span><span class="lvl">100</span></div><div class="extra"><div class="price"><span>19 кр.</span></div></div></div></div></div></div>

3. В новом появившемся popup нужно нажать на кнопку 'Лечить всех'

4. Дожидаемся пока не появится алерты что все покемоны вылечены

<div id="divAlerten"><div class="alerten success fadeOutDown animated"><div class="divIcon"></div><div class="divContainer"><div class="divDat txtgray"></div><div class="button  close justicon"><span class="icon icomoon icon-x"></span></div><div class="divContent">Монстры успешно вылечены.</div></div></div><div class="alerten getting minus"><div class="divIcon"></div><div class="divContainer"><div class="divDat txtgray"></div><div class="button  close justicon"><span class="icon icomoon icon-x"></span></div><div class="divContent"><div><div class="item titled size-middle"><img src="//img.league17.ru/pub/items/tiny/1.png"><div class="infos"><div class="extra"></div><div class="amount">19</div></div><div class="title">Кредит <b>x19</b></div></div><br></div></div></div></div></div>

5. Выполняем функцию которая возвращает нас в ту локацию где мы били диких покемонов
