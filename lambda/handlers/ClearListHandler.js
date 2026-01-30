const {
  RequestHandler,
  getRequestType,
  getIntentName
} = require('ask-sdk-core');
const TodoistService = require('../services/todoistService');

const ClearListHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && getIntentName(handlerInput.requestEnvelope) === 'ClearListIntent';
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
    const todoist = new TodoistService(accessToken);

    try {
      const tasks = await todoist.getTasks(projectId);

      if (tasks.length === 0) {
        return responseBuilder
          .speak("Your list is already empty.")
          .getResponse();
      }

      // Check if this is the confirmation
      const sessionAttributes = attributesManager.getSessionAttributes();
      if (sessionAttributes.confirmingClear) {
        // User confirmed, proceed to clear
        for (const task of tasks) {
          try {
            await todoist.closeTask(task.id);
          } catch (e) {
            console.error(`Failed to close task ${task.id}:`, e);
          }
        }
        sessionAttributes.confirmingClear = false;
        attributesManager.setSessionAttributes(sessionAttributes);

        return responseBuilder
          .speak("Cleared your list.")
          .getResponse();
      }

      // Ask for confirmation
      sessionAttributes.confirmingClear = true;
      attributesManager.setSessionAttributes(sessionAttributes);

      return responseBuilder
        .speak(`Clear all ${tasks.length} items?`)
        .reprompt(`Clear all ${tasks.length} items?`)
        .getResponse();

    } catch (error) {
      console.error('ClearList error:', error);
      return responseBuilder
        .speak("Sorry, couldn't reach Todoist. Try again.")
        .getResponse();
    }
  }
};

module.exports = ClearListHandler;
