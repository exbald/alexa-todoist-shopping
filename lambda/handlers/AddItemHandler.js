const {
  RequestHandler,
  getRequestType,
  getIntentName
} = require('ask-sdk-core');
const TodoistService = require('../services/todoistService');
const PROJECT_NAME = 'Shopping';

const AddItemHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && getIntentName(handlerInput.requestEnvelope) === 'AddItemIntent';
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

    const item = requestEnvelope.request.intent.slots.item.value;
    const dueDate = requestEnvelope.request.intent.slots.dueDate?.value;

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

      await todoist.addTask(item, projectId, dueDate);

      let speech = `Added ${item}.`;
      if (dueDate) {
        speech = `Added ${item} for ${dueDate}.`;
      }

      return responseBuilder
        .speak(speech)
        .getResponse();

    } catch (error) {
      console.error('AddItem error:', error);
      return responseBuilder
        .speak("Sorry, couldn't reach Todoist. Try again.")
        .getResponse();
    }
  }
};

module.exports = AddItemHandler;
