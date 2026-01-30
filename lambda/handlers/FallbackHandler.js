const {
  RequestHandler,
  getRequestType
} = require('ask-sdk-core');
const TodoistService = require('../services/todoistService');
const PROJECT_NAME = 'Shopping';

const FallbackHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && handlerInput.requestEnvelope.request.intent.name === 'FallbackIntent';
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

    // Try to interpret as an item to add
    const item = requestEnvelope.request.intent.slots.item?.value;

    if (!item) {
      return responseBuilder
        .speak('Try saying "add milk" or "what\'s on my list".')
        .reprompt('Try saying "add milk" or "what\'s on my list".')
        .getResponse();
    }

    const todoist = new TodoistService(accessToken);
    let projectId = attributesManager.getSessionAttributes().projectId;

    try {
      // Get or create project
      if (!projectId) {
        const project = await todoist.findProjectByName(PROJECT_NAME);
        if (project) {
          projectId = project.id;
        } else {
          const newProject = await todoist.createProject(PROJECT_NAME);
          projectId = newProject.id;
        }
        // Save to persistent attributes
        const persistentAttributes = await attributesManager.getPersistentAttributes();
        persistentAttributes.projectId = projectId;
        await attributesManager.savePersistentAttributes();
      }

      await todoist.addTask(item, projectId);

      return responseBuilder
        .speak(`Added ${item}.`)
        .getResponse();

    } catch (error) {
      console.error('Fallback error:', error);
      return responseBuilder
        .speak("Sorry, couldn't reach Todoist. Try again.")
        .getResponse();
    }
  }
};

module.exports = FallbackHandler;
