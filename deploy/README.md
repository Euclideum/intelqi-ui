# Deploying ui.intelqi.com on Cloud Run

The docs site is static: the `Dockerfile` builds it and serves it with nginx
on the port Cloud Run gives the container.

## First deploy

```sh
gcloud config set project cc-and-euclideum
gcloud run deploy intelqi-ui-docs \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0
```

`--source .` builds the image with Cloud Build from the repository root.

## The domain

Map `ui.intelqi.com` to the service, as intelqi.com and exam.intelqi.com
are, then add the CNAME record it asks for (`ghs.googlehosted.com`):

```sh
gcloud beta run domain-mappings create \
  --service intelqi-ui-docs \
  --domain ui.intelqi.com \
  --region asia-southeast1
```

## Updating

Run the same `gcloud run deploy` after merging to `main`. To try the image
locally first:

```sh
docker build -t intelqi-ui-docs .
docker run --rm -p 8080:8080 intelqi-ui-docs   # http://localhost:8080
```
