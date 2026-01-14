// Основной скрипт для автоматизации покемон игры
class PokemonAutoBot {
	constructor() {
		this.isRunning = false;
		this.settings = {
			minPP: 2, // Минимальное количество PP перед походом в центр
			minHP: 20, // Минимальный процент HP перед походом в центр
			autoAttack: true,
			wildPokemonMode: true,
			healingEnabled: true,
			pumpPokemonName: '', // Имя покемона для прокачки
			spriteReplacement: false, // Замена спрайтов монстров на покемонов
		};

		this.selectors = {
			wildPokemonButton: '.btnSwitchWilds', // Кнопка включения режима диких покемонов
			// Атаки находятся в контейнере игрока #divFightI
			firstAttackButton: '#divFightI .moves .moveBox .divMoveInfo.clickable', // Первая атака в бою
			movesContainer: '#divFightI .moves', // Контейнер с атаками
			ppCounter: '#divFightI .moves .moveBox .divMoveParams', // PP первой атаки
			hpBar: '#divFightI .progressbar.barHP div', // Полоска HP покемона игрока
			battleScreen: '#divFightH .poke.pokemonBoxCard', // Экран боя (дикий покемон)
			battleContainer: '#divFightH', // Контейнер боя (дикий покемон)
			playerPokemon: '#divFightI .poke.pokemonBoxCard', // Покемон игрока
			alertsContainer: '#divAlerten', // Контейнер с алертами о победе
			movesDisabled: '#divFightI .moves.disabled', // Атаки во время анимации
			// Навигация
			currentLocation: '#divLocTitleText', // Текущая локация
			// Кнопки локаций
			locationButtons: {
				олстон: '#btnGo33',
				горныйПеревал: '#btnGo32',
				монстрцентр: '#btnGo35',
				заросшаяТропа: '#btnGo41',
				безлюднаяДорога: '#btnGo42',
			},
			// Лечение
			healButton: '.btnLocHeal', // Кнопка "Лечение монстров"
			healAllButton: '.menuHealAll', // Кнопка "Лечить всех"
			// Прокачка покемонов
			pokemonSelectionPopup: '.divContext', // Popup выбора покемона
			pokemonListItems: '.divElement.clickable', // Элементы списка покемонов
			delayedBombAttack: '.divMoveTitle:contains("Замедленная бомба")', // Атака "Замедленная бомба"
		};

		// Статистика
		this.statistics = {
			battles: 0,
			wins: 0,
			totalCredits: 0,
			items: {},
			pokemonEncounters: {},
			shinyEncounters: [], // Массив встреч с шайни
		};

		this.currentState = 'idle'; // idle, battle, healing, traveling, needHealing, goingToHeal, healing, returning, pumping
		this.currentBattleId = null; // Для отслеживания уникальности боев
		this.lastActionTime = 0; // Для предотвращения спама
		this.processedAlerts = new Set(); // Для отслеживания уже обработанных алертов
		this.originalLocation = null; // Локация откуда пошли лечиться
		this.healingStep = 0; // Шаг процесса лечения
		this.needsHealing = false; // Флаг необходимости лечения (не сбрасывается при победе)
		this.shinyEncountered = false; // Флаг встречи с шайни
		this.shinyKeepAliveTimer = null; // Таймер для поддержания боя с шайни
		this.isPumpMode = false; // Режим прокачки покемонов
		this.pumpPokemonName = ''; // Имя покемона для прокачки
		this.rainDanceUsed = false; // Флаг использования Танца дождя в текущем бою
		this.isGrindMode = false; // Режим гринда (селективные атаки)
		this.grindTargetPokemon = ''; // Имя покемона для специальной атаки
		this.grindSpecialAttack = ''; // Название специальной атаки

		// Система отслеживания PP атак
		this.trackedPP = {
			rainDance: null, // PP Танца дождя
			delayedBomb: null, // PP Замедленной бомбы
			firstAttack: null, // PP первой атаки (обычный режим)
		};
		this.ppInitialized = false; // Флаг инициализации PP в текущем бою

		// Граф локаций для автоматической навигации
		this.locationGraph = {
			'Площадь Голденрода': {
				Монстроцентр: 'btnGo3',
				'Академия Тренеров': 'btnGo6',
				'Старый район': 'btnGo9',
				'Новый район': 'btnGo10',
			},
			'Монстроцентр (Голденрод)': {
				'Площадь Голденрода': 'btnGo1',
			},
			'Академия Тренеров': {
				'Площадь Голденрода': 'btnGo1',
				'Тренировочная зона': 'btnGo146',
			},
			'Тренировочная зона': {
				'Академия Тренеров': 'btnGo6',
			},
			'Старый район': {
				'Лес вокруг воздушного стадиона': 'btnGo7',
				'Дорога №2': 'btnGo18',
			},
			'Лес вокруг воздушного стадиона': {
				'Старый район': 'btnGo9',
				'Лиственный подлесок': 'btnGo450',
			},
			'Лиственный подлесок': {
				'Лес вокруг воздушного стадиона': 'btnGo7',
			},
			'Дорога №2': {
				'Старый район': 'btnGo9',
				Мост: 'btnGo22',
				'Дорога №4': 'btnGo19',
			},
			Мост: {
				'Дорога №2': 'btnGo18',
				Оливин: 'btnGo23',
			},
			Оливин: {
				Мост: 'btnGo22',
				Монстроцентр: 'btnGo25',
				Пляж: 'btnGo31',
			},
			'Монстроцентр (Оливин)': {
				Оливин: 'btnGo23',
			},
			Пляж: {
				Оливин: 'btnGo23',
				Причал: 'btnGo156',
			},
			Причал: {
				Пляж: 'btnGo31',
			},
			'Дорога №4': {
				Вархолл: 'btnGo52',
				'Дорога №2': 'btnGo18',
			},
			Вархолл: {
				'Дорога №4': 'btnGo19',
				Монстроцентр: 'btnGo53',
			},
			'Монстроцентр (Вархолл)': {
				Вархолл: 'btnGo52',
			},
			'Новый район': {
				'Площадь Голденрода': 'btnGo1',
				'Дорога №1': 'btnGo16',
				'Дорога №3': 'btnGo17',
			},
			'Дорога №1': {
				'Новый район': 'btnGo10',
				'Горный перевал': 'btnGo32',
			},
			'Горный перевал': {
				'Дорога №1': 'btnGo16',
				Олстон: 'btnGo33',
			},
			Олстон: {
				'Горный перевал': 'btnGo32',
				Монстроцентр: 'btnGo35',
				'Заросшая тропа': 'btnGo41',
				'Безлюдная дорога': 'btnGo42',
			},
			'Монстроцентр (Олстон)': {
				Олстон: 'btnGo33',
			},
			'Заросшая тропа': {
				Олстон: 'btnGo33',
				'Глухой колючий лес': 'btnGo45',
			},
			'Глухой колючий лес': {
				'Заросшая тропа': 'btnGo41',
				Подлесок: 'btnGo158',
			},
			Подлесок: {
				'Глухой колючий лес': 'btnGo45',
				'Небольшое озеро': 'btnGo159',
			},
			'Небольшое озеро': {
				Подлесок: 'btnGo158',
			},
			'Безлюдная дорога': {
				Олстон: 'btnGo33',
				Скалы: 'btnGo43',
			},
			Скалы: {
				'Безлюдная дорога': 'btnGo42',
			},
			'Дорога №3': {
				Флауренция: 'btnGo47',
				'Новый район': 'btnGo10',
			},
			Флауренция: {
				'Дорога №3': 'btnGo17',
				Монстроцентр: 'btnGo50',
				'Дорога №8': 'btnGo59',
			},
			'Монстроцентр (Флауренция)': {
				Флауренция: 'btnGo47',
			},
			'Дорога №8': {
				Флауренция: 'btnGo47',
				Ферма: 'btnGo776',
			},
			Ферма: {
				'Дорога №8': 'btnGo59',
				Пасека: 'btnGo779',
			},
			Пасека: {
				Ферма: 'btnGo776',
			},
			// Остров Селен
			Остарон: {
				'Маршрут 5': 'btnGo420',
				'Маршрут 4': 'btnGo418',
				'Монстроцентр (Остарон)': 'btnGo457',
				'Маршрут 8': 'btnGo468',
			},
			'Монстроцентр (Остарон)': {
				Остарон: 'btnGo419',
			},
			'Маршрут 8': {
				Пастбище: 'btnGo465',
				Остарон: 'btnGo419',
			},
			Пастбище: {
				'Маршрут 8': 'btnGo468',
			},
			'Маршрут 16': {
				'Маршрут 14': 'btnGo482',
				'Старая дорога': 'btnGo499',
				'Полигон D': 'btnGo1265',
			},
			'Маршрут 14': {
				'Эстайр сити': 'btnGo481',
				'Восточный тракт': 'btnGo480',
				'Маршрут 16': 'btnGo500',
			},
			'Эстайр сити': {
				'Маршрут 14': 'btnGo482',
				'Маршрут 15': 'btnGo483',
				'Монстроцентр (Эстайр сити)': 'btnGo485',
			},
			'Монстроцентр (Эстайр сити)': {
				'Эстайр сити': 'btnGo481',
			},
			'Маршрут 15': {
				'Эстайр сити': 'btnGo481',
				'Лазурная заводь': 'btnGo489',
			},
			'Лазурная заводь': {
				'Маршрут 15': 'btnGo483',
			},
		};

		this.destination = null; // Целевая локация для навигации
		this.navigationPath = []; // Текущий путь навигации

		this.init();
	}

	init() {
		console.log('Pokemon Auto Bot инициализирован');
		this.loadSettings();
		this.startObserving();
	}

	// Загрузка настроек из хранилища
	async loadSettings() {
		const result = await chrome.storage.sync.get(['pokemonBotSettings']);
		if (result.pokemonBotSettings) {
			this.settings = { ...this.settings, ...result.pokemonBotSettings };
		}

		// Загрузка статистики и состояния
		const localData = await chrome.storage.local.get([
			'pokemonBotStatistics',
			'pokemonBotState',
		]);

		if (localData.pokemonBotStatistics) {
			this.statistics = {
				...this.statistics,
				...localData.pokemonBotStatistics,
			};
			console.log(
				`📊 Загружена статистика. Предметов в items: ${
					Object.keys(this.statistics.items).length
				}`
			);
			if (Object.keys(this.statistics.items).length > 0) {
				console.log(`📦 Загруженные предметы:`, this.statistics.items);
			}
		}

		if (localData.pokemonBotState) {
			const state = localData.pokemonBotState;

			// Проверяем тип навигации (ручная перезагрузка или переход по кнопке)
			const navigationEntries = performance.getEntriesByType('navigation');
			const isManualReload =
				navigationEntries.length > 0 && navigationEntries[0].type === 'reload';

			if (isManualReload) {
				console.log(
					'🔃 Обнаружена ручная перезагрузка страницы. Бот остановлен для новой сессии.'
				);
				this.isRunning = false;
				this.currentState = 'idle';
				this.destination = null;
				this.originalLocation = null;
				this.needsHealing = false;
				this.shinyEncountered = false;
				this.saveState(); // Сохраняем сброшенное состояние
			} else {
				this.isRunning = state.isRunning || false;
				this.currentState = state.currentState || 'idle';
				this.destination = state.destination || null;
				this.originalLocation = state.originalLocation || null;
				this.needsHealing = state.needsHealing || false;
				this.shinyEncountered = state.shinyEncountered || false;

				if (this.isRunning) {
					console.log(
						`🔄 Бот возобновил работу в состоянии: ${this.currentState}`
					);
				}
			}
		}
	}

	// Сохранение настроек
	async saveSettings() {
		await chrome.storage.sync.set({ pokemonBotSettings: this.settings });
	}

	// Сохранение текущего состояния
	async saveState() {
		const state = {
			isRunning: this.isRunning,
			currentState: this.currentState,
			destination: this.destination,
			originalLocation: this.originalLocation,
			needsHealing: this.needsHealing,
			shinyEncountered: this.shinyEncountered,
		};
		await chrome.storage.local.set({ pokemonBotState: state });
	}

	// Наблюдение за изменениями на странице
	startObserving() {
		// Проверка состояния каждые 2 секунды (реже, чтобы избежать спама)
		this.gameStateInterval = setInterval(() => {
			if (this.isRunning) {
				this.checkGameState();
			}
		}, 2000);
	}

	// Проверка текущего состояния игры
	checkGameState() {
		const now = Date.now();
		// Защита от слишком частых вызовов
		if (now - this.lastActionTime < 1500) {
			return;
		}

		// Сначала проверяем алерты о победе (приоритет!)
		if (this.hasVictoryAlerts()) {
			console.log('📢 Обнаружены алерты!');
			this.handleVictoryAlerts();
			return;
		}

		if (this.isBattleActive()) {
			this.handleBattle();
		} else if (this.isOnLocation()) {
			this.handleLocation();
		}
	}

	// Проверка активен ли бой
	isBattleActive() {
		// Проверяем что в #divFightH есть .poke.pokemonBoxCard, а не .pokemonBoxDummy
		const battleElement = document.querySelector(
			'#divFightH .poke.pokemonBoxCard'
		);
		const dummyElement = document.querySelector('#divFightH .pokemonBoxDummy');
		return battleElement && !dummyElement;
	}

	// Проверка находимся ли на локации (не в бою)
	isOnLocation() {
		return !this.isBattleActive();
	}

	// Проверка наличия алертов о победе
	hasVictoryAlerts() {
		const alertsElement = document.querySelector(
			this.selectors.alertsContainer
		);
		const hasAlerts = alertsElement && alertsElement.children.length > 0;
		return hasAlerts;
	}

	// Обработка боя
	handleBattle() {
		const battleContainer = document.querySelector(
			this.selectors.battleContainer
		);
		if (!battleContainer) return;

		// Сброс флага использования Танца дождя для нового боя
		const battleHTML = battleContainer.innerHTML;
		const currentBattleId = this.hashCode(battleHTML);
		if (this.currentBattleId !== currentBattleId) {
			this.rainDanceUsed = false; // Новый бой - можно снова использовать Танец дождя
			this.currentBattleId = currentBattleId;
			this.ppInitialized = false; // Сбрасываем флаг для нового боя
		}

		// 🌟 ПРИОРИТЕТ #1: Проверка на shiny покемона (САМОЕ ВАЖНОЕ!)
		const isShinyPokemon = battleHTML.toLowerCase().includes('shine');

		if (isShinyPokemon && !this.shinyEncountered) {
			// Находим именно того покемона, который шайни, для логов
			const shinyElement = Array.from(
				battleContainer.querySelectorAll('.pokemonBoxCard')
			).find(el => el.innerHTML.toLowerCase().includes('shine'));
			this.handleShinyEncounter(shinyElement || battleContainer);
			return; // Останавливаем всё - shiny найден!
		}

		// Если уже встретили shiny - больше ничего не делаем
		if (this.shinyEncountered) {
			return; // Бот остановлен, не атакуем
		}

		// Только если НЕТ shiny - продолжаем обычную логику:

		// Инициализация PP в начале боя
		if (!this.ppInitialized) {
			this.initializeBattlePP();
		}

		// Проверяем PP перед атакой
		const ppCheck = this.checkPPBeforeAttack();
		if (ppCheck === false) {
			return; // Нужно лечение, не атакуем
		}

		// Автоатака (только если нет shiny и PP достаточно)
		if (this.settings.autoAttack) {
			if (this.isPumpMode && ppCheck === true) {
				// Обычный pump режим с достаточным PP
				this.performPumpAttack();
			} else if (this.isPumpMode && ppCheck === 'normalAttack') {
				// PP мало, завершаем бой обычной атакой
				console.log('⚔️ Завершаю бой обычной атакой из-за малого PP');
				this.performAttack();
			} else if (this.isGrindMode && ppCheck === 'finishBattle') {
				// PP мало в режиме гринда, завершаем бой запасной атакой
				console.log(
					'⚔️ Завершаю бой запасной атакой из-за малого PP (режим гринда)'
				);
				this.performStandardAttack();
			} else if (this.isGrindMode) {
				// В режиме гринда используем селективную логику
				this.performGrindAttack();
			} else if (!this.isPumpMode && ppCheck === 'finishBattle') {
				// PP мало в обычном режиме, завершаем бой запасной атакой
				console.log(
					'⚔️ Завершаю бой запасной атакой из-за малого PP (обычный режим)'
				);
				this.performStandardAttack();
			} else if (!this.isPumpMode) {
				// Обычный режим
				this.performAttack();
			}
		}
	}

	// Простая хэш-функция для создания ID боя
	hashCode(str) {
		let hash = 0;
		for (let i = 0; i < str.length; i++) {
			const char = str.charCodeAt(i);
			hash = (hash << 5) - hash + char;
			hash = hash & hash; // Преобразование в 32-битное число
		}
		return Math.abs(hash);
	}

	// Обработка встречи с шайни покемоном
	handleShinyEncounter(battleElement) {
		console.log('🌟✨ ОБНАРУЖЕН ШАЙНИ ПОКЕМОН! ✨🌟');

		this.shinyEncountered = true;

		// Получаем имя покемона
		const pokemonNameElement = battleElement.querySelector('.name');
		const pokemonName = pokemonNameElement
			? pokemonNameElement.textContent.trim()
			: 'Неизвестный';

		// Сохраняем в статистику
		const shinyData = {
			name: pokemonName,
			date: new Date().toISOString(),
			location: this.getCurrentLocation(),
		};

		this.statistics.shinyEncounters.push(shinyData);
		chrome.storage.local.set({ pokemonBotStatistics: this.statistics });

		console.log(
			`🌟 Шайни покемон: ${pokemonName} на локации: ${shinyData.location}`
		);

		// ОСТАНАВЛИВАЕМ БОТА ПОЛНОСТЬЮ
		this.stop();

		// Воспроизводим звуковые сигналы
		this.playShinyAlert();

		// Запускаем систему поддержания боя
		this.startShinyKeepAlive();

		// Показываем alert пользователю (может не сработать если пользователь ушел)
		setTimeout(() => {
			alert(`🌟 ШАЙНИ ПОКЕМОН ОБНАРУЖЕН! 🌟\n${pokemonName}\nБот остановлен!`);
		}, 500);
	}

	// Звуковые сигналы для привлечения внимания
	playShinyAlert() {
		// Создаем аудио контекст для звуковых сигналов
		try {
			const audioContext = new (window.AudioContext ||
				window.webkitAudioContext)();

			// Функция для создания звукового сигнала
			const playBeep = (frequency, duration, delay = 0) => {
				setTimeout(() => {
					const oscillator = audioContext.createOscillator();
					const gainNode = audioContext.createGain();

					oscillator.connect(gainNode);
					gainNode.connect(audioContext.destination);

					oscillator.frequency.setValueAtTime(
						frequency,
						audioContext.currentTime
					);
					oscillator.type = 'sine';

					gainNode.gain.setValueAtTime(0, audioContext.currentTime);
					gainNode.gain.linearRampToValueAtTime(
						0.3,
						audioContext.currentTime + 0.01
					);
					gainNode.gain.exponentialRampToValueAtTime(
						0.001,
						audioContext.currentTime + duration
					);

					oscillator.start(audioContext.currentTime);
					oscillator.stop(audioContext.currentTime + duration);
				}, delay);
			};

			// Играем мелодичную последовательность звуков
			playBeep(523, 0.2, 0); // C
			playBeep(659, 0.2, 300); // E
			playBeep(784, 0.2, 600); // G
			playBeep(1047, 0.3, 900); // C высокий

			// Повторяем через 2 секунды
			setTimeout(() => {
				playBeep(523, 0.2, 0);
				playBeep(659, 0.2, 300);
				playBeep(784, 0.2, 600);
				playBeep(1047, 0.3, 900);
			}, 2000);
		} catch (error) {
			console.log('Не удалось воспроизвести звук:', error);
		}
	}

	// Поддержание боя с шайни (одна атака каждые 25 секунд)
	startShinyKeepAlive() {
		console.log('🔄 Запускаю систему поддержания боя с шайни');

		// Очищаем предыдущий таймер если есть
		if (this.shinyKeepAliveTimer) {
			clearInterval(this.shinyKeepAliveTimer);
		}

		// Делаем одну атаку каждые 25 секунд чтобы сбросить таймер боя
		this.shinyKeepAliveTimer = setInterval(() => {
			if (!this.isBattleActive()) {
				console.log('🌟 Бой с шайни закончился, останавливаю поддержание');
				clearInterval(this.shinyKeepAliveTimer);
				this.shinyKeepAliveTimer = null;
				return;
			}

			const attackButton = document.querySelector(
				this.selectors.firstAttackButton
			);
			if (attackButton && this.areAttacksAvailable()) {
				console.log('🌟 Делаю атаку для поддержания боя с шайни');
				attackButton.click();
			}
		}, 25000); // Каждые 25 секунд
	}

	// Обработка нахождения на локации
	handleLocation() {
		const currentLocation = this.getCurrentLocation();

		// Если мы прибыли в Монстроцентр во время навигации для лечения
		if (
			this.needsHealing &&
			currentLocation.startsWith('Монстроцентр') &&
			this.currentState === 'traveling'
		) {
			console.log('🏥 Прибыл в монстрцентр, начинаю лечение');
			this.currentState = 'healing';
			this.healingStep = 0;
			this.destination = null;
			this.handleHealingProcess();
			return;
		}

		// Приоритет: если нужно лечение и мы в idle
		if (this.needsHealing && this.currentState === 'idle') {
			this.startHealingProcess();
		} else if (this.currentState === 'traveling') {
			this.continueNavigation();
		} else if (this.currentState === 'healing') {
			this.handleHealingProcess();
		} else if (this.currentState === 'returning') {
			this.continueReturning();
		} else if (
			this.currentState === 'idle' &&
			this.settings.wildPokemonMode &&
			!this.needsHealing
		) {
			this.enableWildPokemonMode();
		}
	}

	// Обработка алертов о победе
	handleVictoryAlerts() {
		const alertsContainer = document.querySelector(
			this.selectors.alertsContainer
		);
		if (!alertsContainer) return;

		// Создаем уникальный ID для этого набора алертов
		const alertsHTML = alertsContainer.innerHTML;
		const alertsId = this.hashCode(alertsHTML);

		// Проверяем, не обработали ли мы уже эти алерты
		if (this.processedAlerts.has(alertsId)) {
			// Просто возвращаемся без повторного подсчета
			return;
		}

		// Отмечаем как обработанные
		this.processedAlerts.add(alertsId);

		// Очищаем старые ID (чтобы не засорять память)
		if (this.processedAlerts.size > 100) {
			const arr = Array.from(this.processedAlerts);
			this.processedAlerts = new Set(arr.slice(-50));
		}

		console.log('🎉 Обнаружены новые алерты о победе!');

		// Увеличиваем счетчик боев и побед
		this.statistics.battles++;
		this.statistics.wins++;
		console.log(
			`⚔️ Бой #${this.statistics.battles}, Победа #${this.statistics.wins}`
		);

		// Собираем статистику
		this.collectBattleStatistics(alertsContainer);

		// Сохраняем обновленную статистику
		console.log(
			`💾 Сохраняю статистику. Предметов в items: ${
				Object.keys(this.statistics.items).length
			}`
		);
		chrome.storage.local.set({ pokemonBotStatistics: this.statistics });

		// Закрываем алерты с задержкой
		this.closeAlerts(alertsContainer);

		// Уменьшаем отслеживаемое PP (потратили на атаку)
		this.decreaseTrackedPP();

		// Проверяем HP после боя
		this.checkHPAfterBattle();

		// Возвращаемся в idle
		this.currentState = 'idle';
		this.currentBattleId = null;
		this.saveState();
	}

	// Закрытие алертов
	closeAlerts(alertsContainer) {
		const closeButtons = alertsContainer.querySelectorAll('.button.close');
		setTimeout(() => {
			closeButtons.forEach((button, index) => {
				setTimeout(() => {
					button.click();
					console.log('Закрываю алерт');
				}, index * 300);
			});
		}, 500);
	}

	// Сбор статистики с алертов
	collectBattleStatistics(alertsContainer) {
		const alerts = alertsContainer.querySelectorAll('.alerten');
		console.log(`📋 Найдено ${alerts.length} алертов`);

		let totalCreditsThisBattle = 0;
		let pokemonName = '';
		let itemsThisBattle = {};

		alerts.forEach((alert, alertIndex) => {
			console.log(`=== Алерт #${alertIndex + 1} ===`);

			// Получение имени покемона из алерта с классом "alerten poke"
			if (alert.classList.contains('poke')) {
				// Имя покемона в .wild .intextpoke (внутри .divContent)
				const pokemonElement = alert.querySelector('.wild .intextpoke');
				if (pokemonElement) {
					pokemonName = pokemonElement.textContent.trim();
					this.statistics.pokemonEncounters[pokemonName] =
						(this.statistics.pokemonEncounters[pokemonName] || 0) + 1;
					console.log(`🐾 Побежден покемон: ${pokemonName}`);
				}
			}

			// Поиск всех предметов в алерте
			// Структура: .item.titled > .infos > .amount (число) и .title (название)
			const items = alert.querySelectorAll('.item.titled');
			console.log(`📦 Найдено ${items.length} предметов в алерте`);

			items.forEach(item => {
				// Количество находится в .infos .amount
				const amountElement = item.querySelector('.infos .amount');
				// Название находится в .title
				const titleElement = item.querySelector('.title');

				if (amountElement && titleElement) {
					const amountText = amountElement.textContent.trim();
					const titleText = titleElement.textContent.trim();

					console.log(`  🔍 Исходный текст количества: "${amountText}"`);
					console.log(`  🔍 Исходный текст названия: "${titleText}"`);

					let itemAmount = 0;

					// Сначала пытаемся получить количество из .amount
					if (amountText) {
						const cleanedAmountText = amountText.replace(/[^0-9]/g, '');
						itemAmount = parseInt(cleanedAmountText) || 0;
						console.log(`  🔍 Количество из .amount: ${itemAmount}`);
					}

					// Если .amount пустой, пытаемся извлечь из .title (ищем x123)
					if (itemAmount === 0) {
						const titleMatch = titleText.match(/x(\d+)/i);
						if (titleMatch) {
							itemAmount = parseInt(titleMatch[1]) || 0;
							console.log(`  🔍 Количество из .title: ${itemAmount}`);
						}
					}

					// Если и в title нет количества, то по умолчанию = 1 (предмет дропнулся)
					if (itemAmount === 0) {
						itemAmount = 1;
						console.log(`  🔍 Количество по умолчанию: ${itemAmount}`);
					}

					// Очищаем название от x123 в конце
					const itemName = titleText.replace(/\s*x\d+$/i, '').trim();

					console.log(`  📍 ${itemName}: ${itemAmount}`);

					if (itemAmount > 0) {
						if (itemName.toLowerCase().includes('кредит')) {
							totalCreditsThisBattle += itemAmount;
							this.statistics.totalCredits += itemAmount;
							console.log(`  💰 +${itemAmount} кредитов`);
						} else {
							// Другие предметы
							console.log(`  🎁 Добавляю предмет: ${itemName} (${itemAmount})`);
							console.log(
								`  📊 Текущее количество ${itemName} в статистике: ${
									this.statistics.items[itemName] || 0
								}`
							);

							this.statistics.items[itemName] =
								(this.statistics.items[itemName] || 0) + itemAmount;
							itemsThisBattle[itemName] =
								(itemsThisBattle[itemName] || 0) + itemAmount;

							console.log(
								`  ✅ Новое количество ${itemName}: ${this.statistics.items[itemName]}`
							);
						}
					}
				} else {
					console.log(
						`  ⚠️ Не найден amountElement или titleElement для предмета`
					);
				}
			});
		});

		// Итоговый лог
		console.log(`\n📊 === ИТОГ БОЯ ===`);
		console.log(`🐾 Покемон: ${pokemonName || 'Неизвестен'}`);
		console.log(`💰 Кредитов за бой: ${totalCreditsThisBattle}`);
		console.log(`💰 Всего кредитов: ${this.statistics.totalCredits}`);
		if (Object.keys(itemsThisBattle).length > 0) {
			console.log(`🎁 Предметы за бой:`, itemsThisBattle);
		}
		console.log(`📈 Все предметы в статистике:`, this.statistics.items);
		console.log(`📈 Полная статистика:`, this.statistics);
	}

	// Получение текущего PP первой атаки
	getCurrentPP() {
		const ppElement = document.querySelector(this.selectors.ppCounter);
		if (!ppElement) {
			console.log('⚠️ PP элемент не найден:', this.selectors.ppCounter);
			return 0;
		}

		const ppText = ppElement.textContent || ppElement.innerText;
		console.log('🔍 PP текст из элемента:', ppText);

		const match = ppText.match(/(\d+)\/\d+/);
		const currentPP = match ? parseInt(match[1]) : 0;

		console.log('🔍 PP регекс результат:', match, '-> PP:', currentPP);
		return currentPP;
	}

	// Получение PP конкретной атаки по названию
	getPPByAttackName(attackName) {
		const movesContainer = document.querySelector(
			this.selectors.movesContainer
		);
		if (!movesContainer) {
			console.log('⚠️ Контейнер атак не найден');
			return 0;
		}

		// Ищем атаку по названию
		const attackButton = Array.from(
			movesContainer.querySelectorAll('.moveBox')
		).find(moveBox => {
			const titleElement = moveBox.querySelector('.divMoveTitle');
			return titleElement && titleElement.textContent.includes(attackName);
		});

		if (attackButton) {
			const ppElement = attackButton.querySelector('.divMoveParams');
			if (ppElement) {
				const ppText = ppElement.textContent || ppElement.innerText;
				const match = ppText.match(/(\d+)\/\d+/);
				const currentPP = match ? parseInt(match[1]) : 0;
				console.log(`🔍 PP атаки "${attackName}": ${currentPP}`);
				return currentPP;
			}
		}

		console.log(`⚠️ Атака "${attackName}" не найдена`);
		return 0;
	}

	// Получение текущего процента HP
	getCurrentHP() {
		const hpBarElement = document.querySelector(this.selectors.hpBar);
		if (!hpBarElement) {
			console.log('⚠️ HP бар не найден:', this.selectors.hpBar);
			return 100; // Если не нашли, считаем что HP полное
		}

		const widthStyle = hpBarElement.style.width;
		if (!widthStyle) return 100;

		const hpPercent = parseFloat(widthStyle.replace('%', ''));
		console.log(`🔍 Текущее HP: ${hpPercent}%`);
		return hpPercent;
	}

	// Проверка доступности атак (не заблокированы анимацией)
	areAttacksAvailable() {
		const movesContainer = document.querySelector(
			this.selectors.movesContainer
		);
		if (!movesContainer) {
			return false;
		}
		return !movesContainer.classList.contains('disabled');
	}

	// Инициализация PP в начале боя
	initializeBattlePP() {
		console.log('🔍 Инициализация PP в начале боя');

		if (this.isPumpMode) {
			// Для pump mode всегда обновляем PP специальных атак в новом бою
			this.trackedPP.rainDance = this.getPPByAttackName('Танец дождя');
			this.trackedPP.delayedBomb = this.getPPByAttackName('Замедленная бомба');
			console.log(
				`🌧️ Отслеживаемое PP - Танец дождя: ${this.trackedPP.rainDance}, Замедленная бомба: ${this.trackedPP.delayedBomb}`
			);
		} else {
			// Для обычного режима всегда обновляем PP первой атаки в новом бою
			this.trackedPP.firstAttack = this.getCurrentPP();
			console.log(
				`⚔️ Отслеживаемое PP первой атаки: ${this.trackedPP.firstAttack}`
			);
		}

		this.ppInitialized = true;
	}

	// Проверка PP перед атакой
	checkPPBeforeAttack() {
		if (this.isPumpMode) {
			// Проверяем PP специальных атак для pump mode
			if (
				this.trackedPP.rainDance !== null &&
				this.trackedPP.rainDance <= this.settings.minPP
			) {
				console.log(
					`🏥 PP Танца дождя слишком мало (${this.trackedPP.rainDance}), завершаю бой обычной атакой и иду лечиться`
				);
				this.needsHealing = true;
				this.disableWildPokemonMode();
				this.saveState();
				// Возвращаем true чтобы завершить текущий бой обычной атакой
				return 'normalAttack';
			}
			if (
				this.trackedPP.delayedBomb !== null &&
				this.trackedPP.delayedBomb <= this.settings.minPP
			) {
				console.log(
					`🏥 PP Замедленной бомбы слишком мало (${this.trackedPP.delayedBomb}), завершаю бой обычной атакой и иду лечиться`
				);
				this.needsHealing = true;
				this.disableWildPokemonMode();
				this.saveState();
				// Возвращаем true чтобы завершить текущий бой обычной атакой
				return 'normalAttack';
			}
		} else {
			// Проверяем PP первой атаки для обычного режима и гринда
			if (
				this.trackedPP.firstAttack !== null &&
				this.trackedPP.firstAttack <= this.settings.minPP
			) {
				console.log(
					`🏥 PP первой атаки слишком мало (${this.trackedPP.firstAttack}), завершаю бой запасной атакой и иду лечиться`
				);
				this.needsHealing = true;
				this.disableWildPokemonMode();
				this.saveState();
				// Возвращаем 'finishBattle' чтобы завершить текущий бой запасной атакой
				return 'finishBattle';
			}
		}

		return true; // PP достаточно, можно атаковать обычным способом
	}

	// Уменьшение отслеживаемого PP после атаки
	decreaseTrackedPP() {
		if (this.isPumpMode) {
			// В pump mode уменьшаем PP использованной атаки
			if (this.rainDanceUsed && this.trackedPP.rainDance !== null) {
				// Если использовали Танец дождя, уменьшаем его PP
				this.trackedPP.rainDance -= 1;
				console.log(
					`🌧️ PP Танца дождя уменьшено до: ${this.trackedPP.rainDance}`
				);

				// Сразу проверяем нужно ли лечение
				if (this.trackedPP.rainDance <= this.settings.minPP) {
					console.log(
						`🏥 PP Танца дождя стало слишком мало (${this.trackedPP.rainDance}), нужно лечение`
					);
					this.needsHealing = true;
					this.disableWildPokemonMode();
					this.saveState();
				}
			} else if (this.trackedPP.delayedBomb !== null) {
				// Если использовали Замедленную бомбу, уменьшаем её PP
				this.trackedPP.delayedBomb -= 1;
				console.log(
					`🎯 PP Замедленной бомбы уменьшено до: ${this.trackedPP.delayedBomb}`
				);

				// Сразу проверяем нужно ли лечение
				if (this.trackedPP.delayedBomb <= this.settings.minPP) {
					console.log(
						`🏥 PP Замедленной бомбы стало слишком мало (${this.trackedPP.delayedBomb}), нужно лечение`
					);
					this.needsHealing = true;
					this.disableWildPokemonMode();
					this.saveState();
				}
			}
		} else {
			// В обычном режиме уменьшаем PP первой атаки
			if (this.trackedPP.firstAttack !== null) {
				this.trackedPP.firstAttack -= 1;
				console.log(
					`⚔️ PP первой атаки уменьшено до: ${this.trackedPP.firstAttack}`
				);

				// Сразу проверяем нужно ли лечение
				if (this.trackedPP.firstAttack <= this.settings.minPP) {
					console.log(
						`🏥 PP первой атаки стало слишком мало (${this.trackedPP.firstAttack}), нужно лечение`
					);
					this.needsHealing = true;
					this.disableWildPokemonMode();
					this.saveState();
				}
			}
		}
	}

	// Проверка HP после боя
	checkHPAfterBattle() {
		const currentHP = this.getCurrentHP();
		console.log(`📊 HP после боя: ${currentHP}%`);

		// Проверяем только HP
		if (currentHP <= this.settings.minHP && this.settings.healingEnabled) {
			console.log(`🏥 HP слишком мало (${currentHP}%), нужно лечение`);
			this.disableWildPokemonMode();
			this.needsHealing = true;
			this.saveState();
		} else if (currentHP <= this.settings.minHP) {
			console.log(
				`⚠️ HP слишком мало (${currentHP}%), но автолечение отключено`
			);
		}
	}

	// Выполнение атаки
	performAttack() {
		const now = Date.now();
		// Защита от слишком частых атак
		if (now - this.lastActionTime < 1500) {
			return;
		}

		// Проверяем наличие дикого покемона в бою
		const wildPokemon = document.querySelector(
			'#divFightH .poke.pokemonBoxCard'
		);
		if (!wildPokemon) {
			console.log('⚠️ Дикий покемон не найден');
			return;
		}

		// Ищем контейнер с атаками в #divFightI (покемон игрока)
		const movesContainer = document.querySelector(
			this.selectors.movesContainer
		);

		if (!movesContainer) {
			console.log('⚠️ Контейнер атак не найден в #divFightI');
			return;
		}

		if (movesContainer.classList.contains('disabled')) {
			console.log('⏳ Атаки заблокированы (анимация)');
			return;
		}

		// Ищем все доступные атаки
		const attackButtons = movesContainer.querySelectorAll(
			'.moveBox .divMoveInfo.clickable'
		);

		if (attackButtons.length === 0) {
			console.log('⚠️ Нет доступных атак');
			return;
		}

		// Пробуем найти атаку с PP > 0
		let attackButton = null;
		let attackIndex = -1;

		// Сначала пробуем первую атаку
		if (attackButtons[0]) {
			const firstPP = this.getAttackPP(attackButtons[0]);
			if (firstPP > 0) {
				attackButton = attackButtons[0];
				attackIndex = 0;
			}
		}

		// Если первая атака недоступна, пробуем вторую
		if (!attackButton && attackButtons[1]) {
			const secondPP = this.getAttackPP(attackButtons[1]);
			if (secondPP > 0) {
				attackButton = attackButtons[1];
				attackIndex = 1;
				console.log('⚠️ Первая атака без PP, использую вторую атаку');
			}
		}

		// Если и вторая недоступна, пробуем любую доступную
		if (!attackButton) {
			for (let i = 2; i < attackButtons.length; i++) {
				const pp = this.getAttackPP(attackButtons[i]);
				if (pp > 0) {
					attackButton = attackButtons[i];
					attackIndex = i;
					console.log(`⚠️ Использую атаку #${i + 1} (резервная)`);
					break;
				}
			}
		}

		if (attackButton) {
			// Рандомная задержка от 0.5 до 2 секунд
			const delay = Math.random() * 1500 + 500;

			setTimeout(() => {
				console.log(`⚔️ Выполняю атаку #${attackIndex + 1}`);
				attackButton.click();
				this.lastActionTime = Date.now();
			}, delay);
		} else {
			console.log('❌ Все атаки без PP! Нужно срочно лечение!');
			this.needsHealing = true;
			this.disableWildPokemonMode();
			this.saveState();
		}
	}

	// Получение PP конкретной кнопки атаки
	getAttackPP(attackButton) {
		const moveBox = attackButton.closest('.moveBox');
		if (!moveBox) return 0;

		const ppElement = moveBox.querySelector('.divMoveParams');
		if (!ppElement) return 0;

		const ppText = ppElement.textContent || ppElement.innerText;
		const match = ppText.match(/(\d+)\/\d+/);
		return match ? parseInt(match[1]) : 0;
	}

	// ============== РЕЖИМ ПРОКАЧКИ ==============

	// Запуск режима прокачки
	startPumpMode(pokemonName) {
		// Если бот уже работает в обычном режиме, останавливаем его
		if (this.isRunning && !this.isPumpMode) {
			console.log('🔄 Остановка обычного режима для запуска прокачки');
			this.stop();
		}

		this.isPumpMode = true;
		this.pumpPokemonName = pokemonName;
		this.rainDanceUsed = false; // Сбрасываем флаг для нового режима
		this.isRunning = true;
		this.currentState = 'idle';
		this.shinyEncountered = false;

		console.log(`🎯 Запущен режим прокачки для покемона: ${pokemonName}`);

		// Включаем режим диких покемонов если он не включен
		if (!this.isWildModeActive()) {
			this.enableWildPokemonMode();
		}

		this.saveState();
	}

	// ============== РЕЖИМ ГРИНДА ==============

	// Запуск режима гринда
	startGrindMode(targetPokemon, specialAttack) {
		console.log(
			`⚔️ Запуск режима гринда: ${targetPokemon} -> ${specialAttack}`
		);
		this.isGrindMode = true;
		this.isRunning = true;
		this.grindTargetPokemon = targetPokemon;
		this.grindSpecialAttack = specialAttack;
		this.currentState = 'grinding';

		// Активируем режим диких покемонов если выключен
		if (!this.isWildModeActive()) {
			console.log('🔄 Включаю режим диких покемонов для гринда');
			this.enableWildPokemonMode();
		}

		// Сохраняем состояние
		this.saveState();
		console.log('✅ Режим гринда активен');
	}

	// Атака в режиме гринда
	performGrindAttack() {
		// Проверяем доступность атак
		if (!this.areAttacksAvailable()) {
			console.log('⏳ Атаки заблокированы анимацией, жду...');
			return;
		}

		// Получаем имя противника
		const battleContainer = document.querySelector('#divFightH');
		if (!battleContainer) return;

		const enemyNameElement = battleContainer.querySelector(
			'.maincardContainer .title .name'
		);

		const enemyName = enemyNameElement.textContent.trim();
		console.log(`🎯 Противник: ${enemyName}`);

		// Проверяем, это целевой покемон или нет
		const isTargetPokemon = enemyName
			.toLowerCase()
			.includes(this.grindTargetPokemon.toLowerCase());

		if (isTargetPokemon) {
			console.log(
				`🎯 Это целевой покемон! Использую специальную атаку: ${this.grindSpecialAttack}`
			);

			// Ищем специальную атаку по названию
			const movesContainer = document.querySelector('#divFightI .moves');
			if (!movesContainer) return;

			const attackButtons = movesContainer.querySelectorAll(
				'.moveBox .divMoveInfo.clickable'
			);
			let specialAttackFound = false;

			for (const button of attackButtons) {
				const attackName = button
					.querySelector('.divMoveTitle')
					?.textContent?.trim();
				if (
					attackName &&
					attackName
						.toLowerCase()
						.includes(this.grindSpecialAttack.toLowerCase())
				) {
					// Проверяем PP специальной атаки
					const attackPP = this.getAttackPP(button);
					if (attackPP > 0) {
						console.log(
							`⚔️ Атакую специальной атакой: ${attackName} (PP: ${attackPP})`
						);
						button.click();
						this.lastActionTime = Date.now();
						specialAttackFound = true;
						break;
					} else {
						console.log(`⚠️ Специальная атака ${attackName} не имеет PP!`);
					}
				}
			}

			if (!specialAttackFound) {
				console.log(
					'❌ Специальная атака не найдена или нет PP, пытаюсь использовать первую атаку'
				);
				// Используем обычную логику атаки
				this.performStandardAttack();
			}
		} else {
			console.log('🗡️ Обычный покемон, использую первую атаку');
			// Используем обычную логику атаки
			this.performStandardAttack();
		}
	}

	// Стандартная атака (для обычных покемонов в режиме гринда и обычном режиме)
	performStandardAttack() {
		const movesContainer = document.querySelector('#divFightI .moves');
		if (!movesContainer) return;

		const attackButtons = movesContainer.querySelectorAll(
			'.moveBox .divMoveInfo.clickable'
		);
		if (attackButtons.length === 0) return;

		// Пытаемся использовать первую атаку
		const firstAttack = attackButtons[0];
		const firstAttackPP = this.getAttackPP(firstAttack);

		if (firstAttackPP > 0) {
			const attackName =
				firstAttack.querySelector('.divMoveTitle')?.textContent?.trim() ||
				'Атака 1';
			console.log(
				`🗡️ Атакую первой атакой: ${attackName} (PP: ${firstAttackPP})`
			);
			firstAttack.click();
			this.lastActionTime = Date.now();
		} else {
			// Если первая атака без PP, пытаемся найти любую доступную
			let attackUsed = false;
			for (const button of attackButtons) {
				const attackPP = this.getAttackPP(button);
				if (attackPP > 0) {
					const attackName =
						button.querySelector('.divMoveTitle')?.textContent?.trim() ||
						'Атака';
					console.log(
						`🗡️ Атакую запасной атакой: ${attackName} (PP: ${attackPP})`
					);
					button.click();
					this.lastActionTime = Date.now();
					attackUsed = true;
					break;
				}
			}

			if (!attackUsed) {
				console.log('❌ Все атаки без PP! Нужно лечение');
				this.needsHealing = true;
			}
		}
	}

	// Атака в режиме прокачки (Замедленная бомба)
	performPumpAttack() {
		const now = Date.now();
		if (now - this.lastActionTime < 1500) {
			return;
		}

		// Проверяем наличие дикого покемона
		const wildPokemon = document.querySelector(
			'#divFightH .poke.pokemonBoxCard'
		);
		if (!wildPokemon) {
			console.log('⚠️ Дикий покемон не найден');
			return;
		}

		// Ищем контейнер атак
		const movesContainer = document.querySelector(
			this.selectors.movesContainer
		);
		if (!movesContainer) {
			console.log('⚠️ Контейнер атак не найден в #divFightI');
			return;
		}

		if (movesContainer.classList.contains('disabled')) {
			console.log('⏳ Атаки заблокированы (анимация)');
			return;
		}

		// Сначала проверяем и используем Танец дождя для изменения погоды
		const rainDanceButton = Array.from(
			movesContainer.querySelectorAll('.moveBox .divMoveInfo.clickable')
		).find(button => {
			const titleElement = button.querySelector('.divMoveTitle');
			return titleElement && titleElement.textContent.includes('Танец дождя');
		});

		// Проверяем, использовался ли уже Танец дождя в этом бою
		if (!this.rainDanceUsed && rainDanceButton) {
			// Проверяем PP Танца дождя
			const rainDancePP = this.getPPByAttackName('Танец дождя');
			if (rainDancePP <= this.settings.minPP) {
				console.log(
					`⚠️ PP Танца дождя слишком мало (${rainDancePP}), нужно лечение`
				);
				this.needsHealing = true;
				this.saveState();
				return;
			}

			console.log('🌧️ Использую Танец дождя для изменения погоды');
			rainDanceButton.click();
			this.lastActionTime = Date.now();
			this.rainDanceUsed = true; // Отмечаем что использовали
			return; // Ждем следующего хода для Замедленной бомбы
		}

		// Теперь используем Замедленную бомбу
		const delayedBombButton = Array.from(
			movesContainer.querySelectorAll('.moveBox .divMoveInfo.clickable')
		).find(button => {
			const titleElement = button.querySelector('.divMoveTitle');
			return (
				titleElement && titleElement.textContent.includes('Замедленная бомба')
			);
		});

		if (delayedBombButton) {
			// Проверяем PP Замедленной бомбы
			const delayedBombPP = this.getPPByAttackName('Замедленная бомба');
			if (delayedBombPP <= this.settings.minPP) {
				console.log(
					`⚠️ PP Замедленной бомбы слишком мало (${delayedBombPP}), нужно лечение`
				);
				this.needsHealing = true;
				this.saveState();
				return;
			}

			console.log('🎯 Использую Замедленную бомбу');
			delayedBombButton.click();
			this.lastActionTime = Date.now();

			// Ждем появления popup с выбором покемона
			setTimeout(() => {
				this.handlePokemonSelection();
			}, 1000);
		} else {
			console.log(
				'⚠️ Атака "Замедленная бомба" не найдена. Использую обычную атаку.'
			);
			this.performAttack();
		}
	}

	// Обработка выбора покемона в popup
	handlePokemonSelection() {
		const popup = document.querySelector('.divContext');
		if (!popup) {
			console.log('⚠️ Popup выбора покемона не найден');
			return;
		}

		// Ищем покемона по имени
		const pokemonElements = popup.querySelectorAll('.divElement.clickable');
		let targetPokemon = null;

		for (const element of pokemonElements) {
			const nameElement = element.querySelector('.name');
			if (
				nameElement &&
				nameElement.textContent.trim() === this.pumpPokemonName
			) {
				targetPokemon = element;
				break;
			}
		}

		if (targetPokemon) {
			console.log(`🎯 Выбираю покемона для прокачки: ${this.pumpPokemonName}`);
			targetPokemon.click();
		} else {
			console.log(
				`⚠️ Покемон "${this.pumpPokemonName}" не найден в списке. Доступные покемоны:`
			);
			pokemonElements.forEach((element, index) => {
				const nameElement = element.querySelector('.name');
				if (nameElement) {
					console.log(`  ${index + 1}. ${nameElement.textContent.trim()}`);
				}
			});

			// Закрываем popup
			const closeButton = popup.querySelector('.btnClose');
			if (closeButton) {
				closeButton.click();
			}
		}
	}

	// ============== КОНЕЦ РЕЖИМА ПРОКАЧКИ ==============

	// Включение режима диких покемонов
	enableWildPokemonMode() {
		const wildButton = document.querySelector(this.selectors.wildPokemonButton);
		if (wildButton && !wildButton.classList.contains('pressed')) {
			console.log('Включаю режим диких покемонов');
			wildButton.click();
			this.currentState = 'hunting';
		}
	}

	// Выключение режима диких покемонов
	disableWildPokemonMode() {
		const wildButton = document.querySelector(this.selectors.wildPokemonButton);
		if (wildButton && wildButton.classList.contains('pressed')) {
			console.log('Выключаю режим диких покемонов');
			wildButton.click();
		}
	}

	// Проверка включен ли режим диких покемонов
	isWildModeActive() {
		const wildButton = document.querySelector(this.selectors.wildPokemonButton);
		return wildButton && wildButton.classList.contains('pressed');
	}

	// ============== НАВИГАЦИЯ И ЛЕЧЕНИЕ ==============

	// Получение текущей локации
	getCurrentLocation() {
		const locationElement = document.querySelector(
			this.selectors.currentLocation
		);
		if (!locationElement) return null;

		let locationName = locationElement.textContent.trim();

		// Если мы в Монстроцентре, нужно уточнить в каком именно
		if (locationName === 'Монстроцентр') {
			if (document.querySelector('#btnGo1')) return 'Монстроцентр (Голденрод)';
			if (document.querySelector('#btnGo23')) return 'Монстроцентр (Оливин)';
			if (document.querySelector('#btnGo52')) return 'Монстроцентр (Вархолл)';
			if (document.querySelector('#btnGo33')) return 'Монстроцентр (Олстон)';
			if (document.querySelector('#btnGo47'))
				return 'Монстроцентр (Флауренция)';
			if (document.querySelector('#btnGo419')) return 'Монстроцентр (Остарон)';
			if (document.querySelector('#btnGo481'))
				return 'Монстроцентр (Эстайр сити)';
		}

		return locationName;
	}

	// Поиск кратчайшего пути (BFS)
	findPath(start, end) {
		if (start === end) return [];
		if (!this.locationGraph[start]) return null;

		const queue = [[start, []]];
		const visited = new Set([start]);

		while (queue.length > 0) {
			const [current, path] = queue.shift();

			const neighbors = this.locationGraph[current];
			if (!neighbors) continue;

			for (const [neighbor, buttonId] of Object.entries(neighbors)) {
				// Если цель - "Монстроцентр" (любой), проверяем по названию
				if (end === 'Монстроцентр' && neighbor.startsWith('Монстроцентр')) {
					return [...path, { name: neighbor, buttonId }];
				}

				if (neighbor === end) {
					return [...path, { name: neighbor, buttonId }];
				}

				if (!visited.has(neighbor)) {
					visited.add(neighbor);
					queue.push([neighbor, [...path, { name: neighbor, buttonId }]]);
				}
			}
		}

		return null;
	}

	// Переход на локацию по ID кнопки
	goToLocationById(buttonId) {
		const button = document.querySelector(`#${buttonId}`);
		if (button) {
			console.log(`🚶 Нажимаю кнопку перехода: ${buttonId}`);
			button.click();
			this.lastActionTime = Date.now();
			return true;
		} else {
			console.log(`⚠️ Кнопка перехода не найдена: #${buttonId}`);
			return false;
		}
	}

	// Начало навигации к цели
	navigateTo(destinationName) {
		this.destination = destinationName;
		this.currentState = 'traveling';
		this.isRunning = true; // Включаем бота для перемещения
		console.log(`🎯 Установлена цель навигации: ${this.destination}`);
		this.saveState();
		this.continueNavigation();
	}

	// Продолжение навигации
	continueNavigation() {
		const currentLoc = this.getCurrentLocation();
		if (!currentLoc) return;

		if (
			currentLoc === this.destination ||
			(this.destination === 'Монстроцентр' &&
				currentLoc.startsWith('Монстроцентр'))
		) {
			console.log('✅ Прибыл в пункт назначения!');
			this.currentState = 'idle';
			this.destination = null;
			this.saveState();
			return;
		}

		const path = this.findPath(currentLoc, this.destination);
		if (!path || path.length === 0) {
			console.log(`⚠️ Путь до ${this.destination} не найден!`);
			this.currentState = 'idle';
			this.destination = null;
			this.saveState();
			return;
		}

		const nextStep = path[0];
		console.log(
			`🚶 Следующий шаг: ${nextStep.name} (кнопка ${nextStep.buttonId})`
		);

		if (this.goToLocationById(nextStep.buttonId)) {
			// Ждем перехода
			setTimeout(() => {
				if (this.isRunning) this.continueNavigation();
			}, 2500);
		} else {
			console.log('⚠️ Не удалось совершить переход');
			this.currentState = 'idle';
		}
	}

	// Начало процесса лечения
	startHealingProcess() {
		console.log('🏥 Начинаю процесс лечения');
		const currentLocation = this.getCurrentLocation();

		// Сохраняем текущую локацию если ещё не сохранена
		if (!this.originalLocation && !currentLocation.startsWith('Монстроцентр')) {
			this.originalLocation = currentLocation;
			console.log(`📍 Сохранил исходную локацию: ${this.originalLocation}`);
		}

		if (currentLocation.startsWith('Монстроцентр')) {
			// Уже в центре, начинаем лечение
			this.currentState = 'healing';
			this.healingStep = 0;
			this.saveState();
			this.handleHealingProcess();
		} else {
			// Нужно идти в ближайший центр
			this.saveState();
			this.navigateTo('Монстроцентр');
		}
	}

	// Процесс лечения в центре
	handleHealingProcess() {
		if (this.healingStep === 0) {
			// Шаг 1: Нажимаем кнопку "Лечение монстров"
			const healButton = document.querySelector(this.selectors.healButton);
			if (healButton) {
				console.log('💊 Нажимаю "Лечение монстров"');
				healButton.click();
				this.healingStep = 1;
				this.healAllAttempts = 0; // Счетчик попыток найти кнопку
				setTimeout(() => {
					this.handleHealingProcess();
				}, 1500); // Увеличил задержку для появления popup
			} else {
				console.log('⚠️ Кнопка лечения не найдена');
				this.currentState = 'idle';
				this.needsHealing = false;
			}
		} else if (this.healingStep === 1) {
			// Шаг 2: Ищем и нажимаем "Лечить всех"
			const healAllButton = document.querySelector(
				this.selectors.healAllButton
			);
			if (healAllButton) {
				console.log('🔄 Нажимаю "Лечить всех"');
				healAllButton.click();
				this.healingStep = 2;
				this.healAllAttempts = 0;
				// Ждем алертов о лечении
				setTimeout(() => {
					this.waitForHealingAlerts();
				}, 1500);
			} else {
				// Кнопка ещё не появилась, пробуем снова
				this.healAllAttempts = (this.healAllAttempts || 0) + 1;
				console.log(
					`⏳ Жду появления кнопки "Лечить всех" (попытка ${this.healAllAttempts}/10)`
				);

				if (this.healAllAttempts < 10) {
					setTimeout(() => {
						this.handleHealingProcess();
					}, 500);
				} else {
					console.log('⚠️ Кнопка "Лечить всех" не появилась, проверяю алерты');
					this.healingStep = 2;
					this.waitForHealingAlerts();
				}
			}
		}
	}

	// Ожидание алертов о лечении
	waitForHealingAlerts() {
		const alertsContainer = document.querySelector(
			this.selectors.alertsContainer
		);

		if (alertsContainer && alertsContainer.children.length > 0) {
			// Есть алерты, проверяем содержимое
			const alertsHTML = alertsContainer.innerHTML;

			// Проверяем успешное лечение ИЛИ что лечение не требуется
			if (
				alertsHTML.includes('Монстры успешно вылечены') ||
				alertsHTML.includes('успешно вылечен') ||
				alertsHTML.includes('Лечение не требуется') ||
				alertsHTML.includes('не требуется')
			) {
				console.log('✅ Лечение завершено!');

				// Сбрасываем флаг лечения СРАЗУ и сбрасываем отслеживаемое PP
				this.needsHealing = false;
				this.resetTrackedPP();
				this.saveState();

				// Закрываем алерты
				const closeButtons = alertsContainer.querySelectorAll('.button.close');
				closeButtons.forEach((button, index) => {
					setTimeout(() => {
						button.click();
						console.log('Закрываю алерт лечения');
					}, index * 300);
				});

				// Начинаем возвращение после закрытия алертов
				setTimeout(() => {
					this.startReturning();
				}, 1500);

				return;
			}
		}

		// Алертов пока нет, продолжаем ждать (но не бесконечно)
		if (this.healingStep < 10) {
			// Максимум 10 попыток
			this.healingStep++;
			setTimeout(() => {
				this.waitForHealingAlerts();
			}, 1000);
		} else {
			console.log('⚠️ Таймаут ожидания алертов лечения, продолжаем');
			this.needsHealing = false;
			this.saveState();
			this.startReturning();
		}
	}

	// Начало возвращения на исходную локацию
	startReturning() {
		if (!this.originalLocation) {
			console.log('⚠️ Не помню исходную локацию, остаюсь здесь');
			this.currentState = 'idle';
			this.saveState();
			return;
		}

		console.log(`🔙 Возвращаюсь на: ${this.originalLocation}`);
		this.navigateTo(this.originalLocation);
		this.currentState = 'returning';
		this.saveState();
	}

	// Продолжение возвращения
	continueReturning() {
		const currentLocation = this.getCurrentLocation();

		if (currentLocation === this.originalLocation) {
			console.log('✅ Вернулся на исходную локацию!');
			this.currentState = 'idle';
			this.originalLocation = null;
			this.needsHealing = false;
			this.saveState();
			setTimeout(() => {
				this.enableWildPokemonMode();
			}, 1000);
			return;
		}

		this.continueNavigation();
	}

	// ============== КОНЕЦ НАВИГАЦИИ И ЛЕЧЕНИЯ ==============

	// Запуск бота
	start() {
		this.isRunning = true;
		this.processedAlerts = new Set();
		this.healingStep = 0;
		this.needsHealing = false;
		this.currentState = 'idle';
		this.currentBattleId = null;
		this.shinyEncountered = false;

		// Сохраняем текущую локацию при запуске
		this.originalLocation = this.getCurrentLocation();
		console.log(
			`Pokemon Auto Bot запущен на локации: ${this.originalLocation}`
		);
		this.saveState();
	}

	// Остановка бота
	stop() {
		this.isRunning = false;
		this.processedAlerts = new Set(); // Очищаем при остановке
		this.originalLocation = null;
		this.healingStep = 0;
		this.needsHealing = false;
		this.shinyEncountered = false;
		this.destination = null;
		this.isPumpMode = false; // Сбрасываем режим прокачки
		this.pumpPokemonName = '';
		this.isGrindMode = false; // Сбрасываем режим гринда
		this.grindTargetPokemon = '';
		this.grindSpecialAttack = '';
		this.rainDanceUsed = false; // Сбрасываем флаг использования Танца дождя
		this.currentBattleId = null;
		if (this.gameStateInterval) {
			clearInterval(this.gameStateInterval);
		}
		this.saveState();
	}

	// Обновление настроек
	updateSettings(newSettings) {
		this.settings = { ...this.settings, ...newSettings };
		this.saveSettings();
	}

	// Получение статистики
	getStatistics() {
		return this.statistics;
	}

	// Сброс статистики
	resetStatistics() {
		this.statistics = {
			battles: 0,
			wins: 0,
			totalCredits: 0,
			items: {},
			pokemonEncounters: {},
			shinyEncounters: [],
		};
		chrome.storage.local.set({ pokemonBotStatistics: this.statistics });
	}

	// Сброс отслеживаемого PP после лечения
	resetTrackedPP() {
		this.trackedPP = {
			rainDance: null,
			delayedBomb: null,
			firstAttack: null,
		};
		this.ppInitialized = false;
		console.log('🔄 Отслеживаемое PP сброшено после лечения');
	}

	// Получение статуса бота
	getStatus() {
		return {
			isRunning: this.isRunning,
			currentState: this.currentState,
		};
	}
}

// Класс для замены спрайтов монстров на покемонов
class SpriteReplacer {
	constructor() {
		this.enabled = false;
		this.pokemonBaseURL =
			'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
		this.gameImagePattern =
			/\/\/img\.league17\.ru\/pub\/mnst\/norm\/.*?\/([0-9]+)\.(png|gif)/;
		this.observer = null;
		this.processedImages = new Set();
	}

	// Включение/выключение замены спрайтов
	updateSettings(enabled) {
		console.log(
			`🎨 SpriteReplacer: изменение настроек с ${this.enabled} на ${enabled}`
		);
		this.enabled = enabled;
		if (enabled) {
			this.startReplacement();
		} else {
			this.stopReplacement();
		}
	}

	// Запуск замены спрайтов
	startReplacement() {
		console.log('🎨 Запуск замены спрайтов монстров на покемонов');

		// Заменяем существующие изображения
		this.replaceExistingSprites();

		// Запускаем наблюдение за новыми элементами
		this.startObserver();
	}

	// Остановка замены спрайтов
	stopReplacement() {
		console.log('🎨 Остановка замены спрайтов');
		if (this.observer) {
			this.observer.disconnect();
			this.observer = null;
		}
		this.processedImages.clear();
	}

	// Замена существующих спрайтов на странице
	replaceExistingSprites() {
		// Заменяем img элементы
		const images = document.querySelectorAll(
			'img[src*="img.league17.ru/pub/mnst/norm"]'
		);
		images.forEach(img => this.replaceImgElement(img));

		// Заменяем background-image в style атрибутах
		const bgElements = document.querySelectorAll(
			'[style*="img.league17.ru/pub/mnst/norm"]'
		);
		bgElements.forEach(el => this.replaceBackgroundImage(el));
	}

	// Замена img элемента
	replaceImgElement(img) {
		const src = img.src;
		const imageId = `img_${src}`;

		if (this.processedImages.has(imageId)) return;
		this.processedImages.add(imageId);

		const match = src.match(this.gameImagePattern);
		if (match) {
			const pokemonId = match[1];
			const newSrc = `${this.pokemonBaseURL}${pokemonId}.png`;

			console.log(`🎨 Заменяю изображение монстра #${pokemonId} на покемона`);
			img.src = newSrc;
			img.style.imageRendering = 'pixelated'; // Сохраняем пиксельный стиль
		}
	}

	// Замена background-image
	replaceBackgroundImage(element) {
		const style = element.getAttribute('style');
		const imageId = `bg_${style}`;

		if (this.processedImages.has(imageId)) return;
		this.processedImages.add(imageId);

		const match = style.match(this.gameImagePattern);
		if (match) {
			const pokemonId = match[1];
			const newUrl = `${this.pokemonBaseURL}${pokemonId}.png`;

			console.log(`🎨 Заменяю background монстра #${pokemonId} на покемона`);
			const newStyle = style.replace(this.gameImagePattern, newUrl);
			element.setAttribute('style', newStyle);
			element.style.imageRendering = 'pixelated'; // Сохраняем пиксельный стиль
		}
	}

	// Запуск наблюдателя за изменениями DOM
	startObserver() {
		if (this.observer) return;

		this.observer = new MutationObserver(mutations => {
			if (!this.enabled) return;

			mutations.forEach(mutation => {
				mutation.addedNodes.forEach(node => {
					if (node.nodeType === Node.ELEMENT_NODE) {
						// Проверяем добавленный элемент
						if (
							node.tagName === 'IMG' &&
							node.src &&
							node.src.includes('img.league17.ru/pub/mnst/norm')
						) {
							this.replaceImgElement(node);
						}

						if (
							node.style &&
							node.style.backgroundImage &&
							node.style.backgroundImage.includes(
								'img.league17.ru/pub/mnst/norm'
							)
						) {
							this.replaceBackgroundImage(node);
						}

						// Проверяем дочерние элементы
						const childImages =
							node.querySelectorAll &&
							node.querySelectorAll(
								'img[src*="img.league17.ru/pub/mnst/norm"]'
							);
						if (childImages) {
							childImages.forEach(img => this.replaceImgElement(img));
						}

						const childBgElements =
							node.querySelectorAll &&
							node.querySelectorAll('[style*="img.league17.ru/pub/mnst/norm"]');
						if (childBgElements) {
							childBgElements.forEach(el => this.replaceBackgroundImage(el));
						}
					}
				});
			});
		});

		this.observer.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ['src', 'style'],
		});
	}
}

// Инициализация бота при загрузке страницы
const pokemonBot = new PokemonAutoBot();

// Инициализация замены спрайтов
const spriteReplacer = new SpriteReplacer();

// Сообщения от popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
	if (request.action === 'start') {
		pokemonBot.start();
		sendResponse({ status: 'started' });
	} else if (request.action === 'stop') {
		pokemonBot.stop();
		sendResponse({ status: 'stopped' });
	} else if (request.action === 'startPump') {
		pokemonBot.startPumpMode(request.pokemonName);
		sendResponse({ status: 'pump_started' });
	} else if (request.action === 'startGrind') {
		pokemonBot.startGrindMode(request.targetPokemon, request.specialAttack);
		sendResponse({ status: 'grind_started' });
	} else if (request.action === 'startGrind') {
		pokemonBot.startGrindMode(request.targetPokemon, request.specialAttack);
		sendResponse({ status: 'grind_started' });
	} else if (request.action === 'updateSettings') {
		console.log('📥 Получены настройки:', request.settings);

		// Обновляем настройки бота
		pokemonBot.updateSettings(request.settings);

		// Обновляем настройки замены спрайтов
		if (request.settings.spriteReplacement !== undefined) {
			console.log(
				'🎨 Обновляю настройки замены спрайтов:',
				request.settings.spriteReplacement
			);
			spriteReplacer.updateSettings(request.settings.spriteReplacement);
		}

		sendResponse({ status: 'settings_updated' });
	} else if (request.action === 'getStatistics') {
		sendResponse({ statistics: pokemonBot.getStatistics() });
	} else if (request.action === 'resetStatistics') {
		pokemonBot.resetStatistics();
		sendResponse({ status: 'statistics_reset' });
	} else if (request.action === 'getStatus') {
		sendResponse(pokemonBot.getStatus());
	} else if (request.action === 'navigateTo') {
		pokemonBot.navigateTo(request.destination);
		sendResponse({ status: 'started' });
	}
	return true; // Важно для асинхронных ответов
});

// Автозапуск при загрузке страницы (опционально)
window.addEventListener('load', () => {
	console.log('Страница загружена, Pokemon Auto Bot готов');

	// Загружаем настройки замены спрайтов
	chrome.storage.sync.get(['pokemonBotSettings'], result => {
		if (
			result.pokemonBotSettings &&
			result.pokemonBotSettings.spriteReplacement
		) {
			spriteReplacer.updateSettings(
				result.pokemonBotSettings.spriteReplacement
			);
		}
	});
});
