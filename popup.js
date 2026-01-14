// Popup скрипт для управления ботом
document.addEventListener('DOMContentLoaded', function () {
	const startBtn = document.getElementById('startBtn');
	const stopBtn = document.getElementById('stopBtn');
	const startPumpBtn = document.getElementById('startPumpBtn');
	const startGrindBtn = document.getElementById('startGrindBtn');
	const saveSettingsBtn = document.getElementById('saveSettings');
	const statusDiv = document.getElementById('status');
	const refreshStatsBtn = document.getElementById('refreshStats');
	const resetStatsBtn = document.getElementById('resetStats');
	const enableAutoAttackBtn = document.getElementById('enableAutoAttack');
	const goBtn = document.getElementById('goBtn');
	const destinationSelect = document.getElementById('destinationSelect');

	// Элементы настроек
	const minPPInput = document.getElementById('minPP');
	const minHPInput = document.getElementById('minHP');
	const autoAttackInput = document.getElementById('autoAttack');
	const wildPokemonModeInput = document.getElementById('wildPokemonMode');
	const healingEnabledInput = document.getElementById('healingEnabled');
	const pumpPokemonNameInput = document.getElementById('pumpPokemonName');
	const replaceSpritesInput = document.getElementById('replaceSprites');
	const grindTargetPokemonInput = document.getElementById('grindTargetPokemon');
	const grindSpecialAttackInput = document.getElementById('grindSpecialAttack');

	// Вкладки
	const tabButtons = document.querySelectorAll('.tab-button');
	const tabContents = document.querySelectorAll('.tab-content');

	let isRunning = false;

	// Инициализация
	loadSettings();
	setupTabs();
	loadStatistics();
	checkAutoAttackState();

	// Настройка вкладок
	function setupTabs() {
		tabButtons.forEach(button => {
			button.addEventListener('click', () => {
				const targetTab = button.dataset.tab;

				// Удаляем active класс со всех кнопок и вкладок
				tabButtons.forEach(btn => btn.classList.remove('active'));
				tabContents.forEach(content => content.classList.remove('active'));

				// Добавляем active к текущей кнопке и вкладке
				button.classList.add('active');
				const targetContent =
					targetTab === 'main'
						? document.getElementById('mainTab')
						: document.getElementById('statsTab');
				targetContent.classList.add('active');

				// Обновляем статистику при переключении на вкладку статистики
				if (targetTab === 'stats') {
					loadStatistics();
				}
			});
		});
	}

	// Обработчики кнопок
	startBtn.addEventListener('click', startBot);
	stopBtn.addEventListener('click', stopBot);
	startPumpBtn.addEventListener('click', startPumpMode);
	startGrindBtn.addEventListener('click', startGrindMode);
	saveSettingsBtn.addEventListener('click', saveSettings);
	refreshStatsBtn.addEventListener('click', loadStatistics);
	resetStatsBtn.addEventListener('click', resetStatistics);
	enableAutoAttackBtn.addEventListener('click', enableAutoAttack);

	// Дополнительная проверка что кнопка найдена
	if (saveSettingsBtn) {
		console.log('✅ Кнопка сохранения найдена и привязана');
	} else {
		console.error('❌ Кнопка сохранения не найдена!');
	}

	// Навигация
	goBtn.addEventListener('click', () => {
		const destination = destinationSelect.value;
		if (!destination) {
			alert('Пожалуйста, выберите локацию');
			return;
		}

		chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
			chrome.tabs.sendMessage(
				tabs[0].id,
				{ action: 'navigateTo', destination: destination },
				function (response) {
					if (response && response.status === 'started') {
						isRunning = true;
						updateStatus();
						// Показываем визуальный фидбек
						const originalText = goBtn.textContent;
						goBtn.textContent = '🚀 В пути...';
						goBtn.disabled = true;

						setTimeout(() => {
							goBtn.textContent = originalText;
							goBtn.disabled = false;
						}, 2000);
					}
				}
			);
		});
	});

	// Запуск бота
	function startBot() {
		chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
			chrome.tabs.sendMessage(
				tabs[0].id,
				{ action: 'start' },
				function (response) {
					if (response && response.status === 'started') {
						isRunning = true;
						updateStatus();
					}
				}
			);
		});
	}

	// Остановка бота
	function stopBot() {
		chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
			chrome.tabs.sendMessage(
				tabs[0].id,
				{ action: 'stop' },
				function (response) {
					if (response && response.status === 'stopped') {
						isRunning = false;
						updateStatus();
					}
				}
			);
		});
	}

	// Запуск режима прокачки
	function startPumpMode() {
		const pumpPokemonName = pumpPokemonNameInput.value.trim();
		if (!pumpPokemonName) {
			alert('Пожалуйста, введите имя покемона для прокачки');
			return;
		}

		chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
			chrome.tabs.sendMessage(
				tabs[0].id,
				{ action: 'startPump', pokemonName: pumpPokemonName },
				function (response) {
					if (response && response.status === 'pump_started') {
						isRunning = true;
						updateStatus();
						// Показываем визуальный фидбек
						const originalText = startPumpBtn.textContent;
						startPumpBtn.textContent = '🎯 Качаю...';
						startPumpBtn.disabled = true;

						setTimeout(() => {
							startPumpBtn.textContent = originalText;
							startPumpBtn.disabled = false;
						}, 2000);
					}
				}
			);
		});
	}

	// Запуск режима гринда
	function startGrindMode() {
		const grindTargetPokemon = grindTargetPokemonInput.value.trim();
		const grindSpecialAttack = grindSpecialAttackInput.value.trim();

		if (!grindTargetPokemon) {
			alert('Пожалуйста, введите имя покемона для специальной атаки');
			return;
		}

		if (!grindSpecialAttack) {
			alert('Пожалуйста, введите название специальной атаки');
			return;
		}

		chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
			chrome.tabs.sendMessage(
				tabs[0].id,
				{
					action: 'startGrind',
					targetPokemon: grindTargetPokemon,
					specialAttack: grindSpecialAttack,
				},
				function (response) {
					if (response && response.status === 'grind_started') {
						isRunning = true;
						updateStatus();
						// Показываем визуальный фидбек
						const originalText = startGrindBtn.textContent;
						startGrindBtn.textContent = '⚔️ Гриндю...';
						startGrindBtn.disabled = true;

						setTimeout(() => {
							startGrindBtn.textContent = originalText;
							startGrindBtn.disabled = false;
						}, 2000);
					}
				}
			);
		});
	}

	// Сохранение настроек
	function saveSettings() {
		console.log('🔄 Начало сохранения настроек...');

		const settings = {
			minPP: parseInt(minPPInput.value),
			minHP: parseInt(minHPInput.value),
			autoAttack: autoAttackInput.checked,
			wildPokemonMode: wildPokemonModeInput.checked,
			healingEnabled: healingEnabledInput.checked,
			pumpPokemonName: pumpPokemonNameInput.value.trim(),
			spriteReplacement: replaceSpritesInput.checked,
			grindTargetPokemon: grindTargetPokemonInput.value.trim(),
			grindSpecialAttack: grindSpecialAttackInput.value.trim(),
		};

		console.log('📋 Настройки для сохранения:', settings);

		// Сохранение в локальное хранилище
		chrome.storage.sync.set({ pokemonBotSettings: settings }, function () {
			console.log('💾 Настройки сохранены в хранилище');

			// Отправка настроек в content script
			chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
				if (tabs && tabs[0]) {
					console.log('📤 Отправляю настройки в content script...');
					chrome.tabs.sendMessage(
						tabs[0].id,
						{
							action: 'updateSettings',
							settings: settings,
						},
						function (response) {
							if (chrome.runtime.lastError) {
								console.error(
									'❌ Ошибка отправки сообщения:',
									chrome.runtime.lastError
								);
							} else {
								console.log('✅ Настройки отправлены, ответ:', response);
							}
						}
					);
				} else {
					console.error('❌ Не найдена активная вкладка');
				}
			});

			// Показываем уведомление о сохранении
			const originalText = saveSettingsBtn.textContent;
			saveSettingsBtn.textContent = '✅ Сохранено!';
			saveSettingsBtn.style.backgroundColor = '#4CAF50';

			setTimeout(() => {
				saveSettingsBtn.textContent = originalText;
				saveSettingsBtn.style.backgroundColor = '#2196F3';
			}, 1500);
		});
	}

	// Загрузка настроек
	function loadSettings() {
		chrome.storage.sync.get(['pokemonBotSettings'], function (result) {
			if (result.pokemonBotSettings) {
				const settings = result.pokemonBotSettings;
				minPPInput.value = settings.minPP || 2;
				minHPInput.value = settings.minHP || 20;
				autoAttackInput.checked = settings.autoAttack !== false;
				wildPokemonModeInput.checked = settings.wildPokemonMode !== false;
				healingEnabledInput.checked = settings.healingEnabled !== false;
				pumpPokemonNameInput.value = settings.pumpPokemonName || '';
				replaceSpritesInput.checked = settings.spriteReplacement || false;
				grindTargetPokemonInput.value = settings.grindTargetPokemon || '';
				grindSpecialAttackInput.value = settings.grindSpecialAttack || '';
			}
		});
	}

	// Загрузка статистики
	function loadStatistics() {
		chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
			chrome.tabs.sendMessage(
				tabs[0].id,
				{ action: 'getStatistics' },
				function (response) {
					if (response && response.statistics) {
						displayStatistics(response.statistics);
					}
				}
			);
		});
	}

	// Отображение статистики
	function displayStatistics(stats) {
		document.getElementById('battlesCount').textContent = stats.battles || 0;
		document.getElementById('winsCount').textContent = stats.wins || 0;
		document.getElementById('creditsCount').textContent = (
			stats.totalCredits || 0
		).toLocaleString();

		// Отображение шайни покемонов
		const shinyTable = document.getElementById('shinyTable');
		if (stats.shinyEncounters && stats.shinyEncounters.length > 0) {
			const tableHTML = `
				<table class="stats-table">
					<thead>
						<tr><th>🌟 Покемон</th><th>📍 Локация</th><th>📅 Дата</th></tr>
					</thead>
					<tbody>
						${stats.shinyEncounters
							.sort((a, b) => new Date(b.date) - new Date(a.date))
							.map(shiny => {
								const date = new Date(shiny.date).toLocaleDateString('ru-RU', {
									day: '2-digit',
									month: '2-digit',
									year: '2-digit',
									hour: '2-digit',
									minute: '2-digit',
								});
								return `<tr style="background-color: #fff3cd;">
									<td><strong>${shiny.name}</strong></td>
									<td>${shiny.location}</td>
									<td style="font-size: 10px;">${date}</td>
								</tr>`;
							})
							.join('')}
					</tbody>
				</table>
				<div style="background-color: #d4edda; padding: 5px; border-radius: 3px; margin-top: 5px; text-align: center;">
					<small><strong>🌟 Всего шайни: ${stats.shinyEncounters.length}</strong></small>
				</div>
			`;
			shinyTable.innerHTML = tableHTML;
		} else {
			shinyTable.innerHTML =
				'<div style="background-color: #f8f9fa; padding: 10px; border-radius: 3px; text-align: center; color: #6c757d; font-size: 12px;">🌟 Пока шайни покемонов не встречалось 🌟</div>';
		}

		// Отображение встреч с покемонами
		const pokemonTable = document.getElementById('pokemonTable');
		if (
			stats.pokemonEncounters &&
			Object.keys(stats.pokemonEncounters).length > 0
		) {
			const tableHTML = `
        <table class="stats-table">
          <thead>
            <tr><th>Покемон</th><th>Количество</th></tr>
          </thead>
          <tbody>
            ${Object.entries(stats.pokemonEncounters)
							.sort((a, b) => b[1] - a[1])
							.map(
								([name, count]) => `<tr><td>${name}</td><td>${count}</td></tr>`
							)
							.join('')}
          </tbody>
        </table>
      `;
			pokemonTable.innerHTML = tableHTML;
		} else {
			pokemonTable.innerHTML =
				'<p style="color: #666; font-size: 12px;">Пока нет данных</p>';
		}

		// Отображение предметов
		const itemsTable = document.getElementById('itemsTable');
		if (stats.items && Object.keys(stats.items).length > 0) {
			const tableHTML = `
        <table class="stats-table">
          <thead>
            <tr><th>Предмет</th><th>Количество</th></tr>
          </thead>
          <tbody>
            ${Object.entries(stats.items)
							.sort((a, b) => b[1] - a[1])
							.map(
								([name, count]) => `<tr><td>${name}</td><td>${count}</td></tr>`
							)
							.join('')}
          </tbody>
        </table>
      `;
			itemsTable.innerHTML = tableHTML;
		} else {
			itemsTable.innerHTML =
				'<p style="color: #666; font-size: 12px;">Пока нет данных</p>';
		}
	}

	// Сброс статистики
	function resetStatistics() {
		if (confirm('Вы уверены, что хотите сбросить всю статистику?')) {
			chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
				chrome.tabs.sendMessage(
					tabs[0].id,
					{ action: 'resetStatistics' },
					function (response) {
						if (response && response.status === 'statistics_reset') {
							loadStatistics(); // Обновляем отображение
						}
					}
				);
			});
		}
	}

	// Проверка статуса при открытии popup
	chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
		chrome.tabs.sendMessage(
			tabs[0].id,
			{ action: 'getStatus' },
			function (response) {
				if (response) {
					isRunning = response.isRunning;
					updateStatus();
				}
			}
		);
	});

	// Обновление статуса
	function updateStatus() {
		if (isRunning) {
			statusDiv.textContent = 'Запущен';
			statusDiv.className = 'status running';
		} else {
			statusDiv.textContent = 'Остановлен';
			statusDiv.className = 'status stopped';
		}
	}

	// Включение автоатаки после шайни
	function enableAutoAttack() {
		const newSettings = {
			autoAttack: true,
		};

		chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
			chrome.tabs.sendMessage(
				tabs[0].id,
				{
					action: 'updateSettings',
					settings: newSettings,
				},
				function (response) {
					if (response && response.status === 'settings_updated') {
						autoAttackInput.checked = true;
						enableAutoAttackBtn.style.display = 'none';
						console.log('Автоатака включена');
					}
				}
			);
		});
	}

	// Проверка состояния автоатаки при загрузке настроек
	function checkAutoAttackState() {
		chrome.storage.sync.get(['pokemonBotSettings'], function (result) {
			if (
				result.pokemonBotSettings &&
				result.pokemonBotSettings.autoAttack === false
			) {
				enableAutoAttackBtn.style.display = 'block';
			} else {
				enableAutoAttackBtn.style.display = 'none';
			}
		});
	}
});
