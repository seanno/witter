#!/bin/bash

SCRIPTDIR=`dirname $0`

pushd $SCRIPTDIR
docker build -t seanno/shutdownhook:witter -f docker/Dockerfile .
docker push seanno/shutdownhook:witter
popd



