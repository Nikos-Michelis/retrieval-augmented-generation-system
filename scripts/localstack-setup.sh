#!/usr/bin/env bash
# Creates every Azure resource of the project in LocalStack. Safe to run again.
# Uses only "lstk az", so it never touches real Azure.
# Run it from the project root, in Git Bash, each time LocalStack has restarted.
set -euo pipefail
export MSYS_NO_PATHCONV=1    # Git Bash must not change ids that start with /subscriptions

RG=rg-docsearch-dev
LOC=westeurope
ST=stdocsearchdev
SB=sb-docsearch-dev
QUEUE=sbq-documents
TOPIC=evgt-docsearch-dev

echo "1/5 Resource group"
lstk az group create --name $RG --location $LOC -o none

echo "2/5 Storage: PDFs, email templates, a queue to look at events"
lstk az storage account create --resource-group $RG --name $ST --location $LOC --sku Standard_LRS -o none
ST_CONN=$(lstk az storage account show-connection-string --resource-group $RG --name $ST --query connectionString -o tsv)
lstk az storage container create --name documents --connection-string "$ST_CONN" -o none
lstk az storage container create --name email-templates --connection-string "$ST_CONN" -o none
lstk az storage queue create --name document-events --connection-string "$ST_CONN" -o none
for f in doc-func-notifications/email-templates/*.html; do
  lstk az storage blob upload --container-name email-templates --name "$(basename "$f")" --file "$f" \
    --overwrite true --connection-string "$ST_CONN" -o none
done

echo "3/5 Service Bus"
lstk az servicebus namespace create --resource-group $RG --name $SB --location $LOC --sku Standard -o none
lstk az servicebus queue create --resource-group $RG --namespace-name $SB --name $QUEUE \
  --lock-duration PT5M --max-delivery-count 10 \
  --enable-duplicate-detection true --duplicate-detection-history-time-window P1D -o none

echo "4/5 Event Grid: a new PDF goes to the queue"
ST_ID=$(lstk az storage account show --resource-group $RG --name $ST --query id -o tsv)
QUEUE_ID=$(lstk az servicebus queue show --resource-group $RG --namespace-name $SB --name $QUEUE --query id -o tsv)
lstk az eventgrid system-topic create --resource-group $RG --name egst-docsearch-dev --location $LOC \
  --topic-type Microsoft.Storage.StorageAccounts --source "$ST_ID" -o none
lstk az eventgrid system-topic event-subscription create --resource-group $RG \
  --system-topic-name egst-docsearch-dev --name blob-created-to-queue-dev \
  --endpoint-type servicebusqueue --endpoint "$QUEUE_ID" \
  --included-event-types Microsoft.Storage.BlobCreated \
  --subject-begins-with /blobServices/default/containers/documents/ \
  --subject-ends-with .pdf -o none

echo "5/5 Event Grid: DocumentReady and DocumentFailed"
lstk az eventgrid topic create --resource-group $RG --name $TOPIC --location $LOC -o none
TOPIC_ID=$(lstk az eventgrid topic show --resource-group $RG --name $TOPIC --query id -o tsv)
lstk az eventgrid event-subscription create --name events-to-storage-queue-dev \
  --source-resource-id "$TOPIC_ID" --endpoint-type storagequeue \
  --endpoint "$ST_ID/queueServices/default/queues/document-events" -o none

echo
echo "Done. Values for .env and IntelliJ:"
echo
echo "STORAGE_CONNECTION_STRING=$ST_CONN"
echo "SERVICEBUS_CONNECTION_STRING=$(lstk az servicebus namespace authorization-rule keys list --resource-group $RG \
  --namespace-name $SB --name RootManageSharedAccessKey --query primaryConnectionString -o tsv)"
echo "EVENTGRID_TOPIC_ENDPOINT=$(lstk az eventgrid topic show --resource-group $RG --name $TOPIC --query endpoint -o tsv)"
echo "EVENTGRID_TOPIC_KEY=$(lstk az eventgrid topic key list --resource-group $RG --name $TOPIC --query key1 -o tsv)"
