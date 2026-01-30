const {
  RequestHandler,
  getRequestType,
  getIntentName
} = require('ask-sdk-core');
const TodoistService = require('../services/todoistService');

const RemoveItemHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && getIntentName(handlerInput.requestEnvelope) === 'RemoveItemIntent';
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

    const itemToRemove = requestEnvelope.request.intent.slots.item.value.toLowerCase();
    const projectId = attributesManager.getSessionAttributes().projectId;

    if (!projectId) {
      return responseBuilder
        .speak(`Couldn't find ${itemToRemove} on your list.`)
        .getResponse();
    }

    const todoist = new TodoistService(accessToken);

    try {
      const tasks = await todoist.getTasks(projectId);
      const taskToRemove = tasks.find(t => t.content.toLowerCase() === itemToRemove);

      if (!taskToRemove) {
        return responseBuilder
          .speak(`Couldn't find ${itemToRemove} on your list.`)
          .getResponse();
      }

      await todoist.closeTask(taskToRemove.id);

      return responseBuilder
        .speak(`Removed ${taskToRemove.content}.`)
        .getResponse();

    } catch (error) {
      console.error('RemoveItem error:', error);
      return responseBuilder
        .speak("Sorry, couldn't reach Todoist. Try again.")
        .getResponse();
    }
  }
};

module.exports = RemoveItemHandler;
