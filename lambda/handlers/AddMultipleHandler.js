const {
  RequestHandler,
  getRequestType,
  getIntentName
} = require('ask-sdk-core');
const TodoistService = require('../services/todoistService');
const PROJECT_NAME = 'Shopping';

const AddMultipleHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && getIntentName(handlerInput.requestEnvelope) === 'AddMultipleItemsIntent';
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

    const itemOne = requestEnvelope.request.intent.slots.itemOne.value;
    const itemTwo = requestEnvelope.request.intent.slots.itemTwo.value;
    const itemThree = requestEnvelope.request.intent.slots.itemThree?.value;

    const items = [{ content: itemOne }, { content: itemTwo }];
    if (itemThree) {
      items.push({ content: itemThree });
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

      const results = await todoist.addMultipleTasks(items, projectId);
      const failed = results.filter(r => !r.success);
      const succeeded = results.filter(r => r.success);

      if (failed.length === 0) {
        return responseBuilder
          .speak(`Added ${succeeded.length} items.`)
          .getResponse();
      } else {
        return responseBuilder
          .speak(`Added ${succeeded.length} items, ${failed.length} failed. Try again.`)
          .getResponse();
      }

    } catch (error) {
      console.error('AddMultiple error:', error);
      return responseBuilder
        .speak("Sorry, couldn't reach Todoist. Try again.")
        .getResponse();
    }
  }
};

module.exports = AddMultipleHandler;
