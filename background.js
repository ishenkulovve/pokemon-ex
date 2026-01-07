// Background скрипт для расширения
chrome.runtime.onInstalled.addListener(() => {
	console.log('Pokemon Auto Battle Extension установлено');
});

// Обработка сообщений от content script и popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
	if (request.action === 'log') {
		console.log(`[Pokemon Bot]: ${request.message}`);
	}
});

// Хранение состояния бота
let botState = {
	isRunning: false,
	currentLocation: null,
	needsHealing: false,
};

// Функции для работы с состоянием
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
	switch (request.action) {
		case 'updateBotState':
			botState = { ...botState, ...request.state };
			sendResponse({ status: 'updated' });
			break;

		case 'getBotState':
			sendResponse(botState);
			break;
	}
});
