const {
  RequestHandler,
  getRequestType,
  getIntentName
} = require('ask-sdk-core');
const TodoistService = require('../services/todoistService');

const ReadListHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && getIntentName(handlerInput.requestEnvelope) === 'ReadListIntent';
  },
  async handle(handlerInput) {
    const { requestEnvelope, attributesManager, responseBuilder } = handlerInput;
    const accessToken = requestEnvelope.context.System.user.accessToken;

    if (!accessToken) {
      return responseBuilder
        .withLinkAccountCard()
        .speak('Please link your Todoist account.')
        .getResponse();
    }

    const projectId = attributesManager.getSessionAttributes().projectId;

    if (!projectId) {
      return responseBuilder
        .speak("Your list is empty.")
        .getResponse();
    }

    const todoist = new TodoistService(accessToken);

    try {
      const tasks = await todoist.getTasks(projectId);

      if (tasks.length === 0) {
        return responseBuilder
          .speak("Your list is empty.")
          .getResponse();
      }

      const items = tasks.map(t => t.content);
      const speech = `Your list has ${tasks.length} items: ${items.join(', ')}.`;

      return responseBuilder
        .speak(speech)
        .getResponse();

    } catch (error) {
      console.error('ReadList error:', error);
      return responseBuilder
        .speak("Sorry, couldn't reach Todoist. Try again.")
        .getResponse();
    }
  }
};

module.exports = ReadListHandler;
