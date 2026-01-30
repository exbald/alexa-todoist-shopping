const {
  SkillBuilders
} = require('ask-sdk-core');
const { S3PersistenceAdapter } = require('ask-sdk-s3-persistence-adapter');
const { DynamoDbPersistenceAdapter } = require('ask-sdk-dynamodb-persistence-adapter');

const AddItemHandler = require('./handlers/AddItemHandler');
const AddMultipleHandler = require('./handlers/AddMultipleHandler');
const ReadListHandler = require('./handlers/ReadListHandler');
const RemoveItemHandler = require('./handlers/RemoveItemHandler');
const ClearListHandler = require('./handlers/ClearListHandler');
const HelpHandler = require('./handlers/HelpHandler');
const ErrorHandler = require('./handlers/ErrorHandler');
const FallbackHandler = require('./handlers/FallbackHandler');
const RequestInterceptorImpl = require('./interceptors/RequestInterceptor');

// Choose persistence adapter based on environment
// Alexa-hosted uses S3, self-hosted can use DynamoDB
const persistenceAdapter = process.env.DYNAMODB_PERSISTENCE_TABLE_NAME
  ? new DynamoDbPersistenceAdapter({
      tableName: process.env.DYNAMODB_PERSISTENCE_TABLE_NAME,
      createTable: false
    })
  : new S3PersistenceAdapter();

exports.handler = SkillBuilders.custom()
  .addRequestHandlers(
    AddItemHandler,
    AddMultipleHandler,
    ReadListHandler,
    RemoveItemHandler,
    ClearListHandler,
    HelpHandler,
    FallbackHandler
  )
  .addRequestInterceptors(RequestInterceptorImpl)
  .addErrorHandlers(ErrorHandler)
  .withPersistenceAdapter(persistenceAdapter)
  .lambda();
