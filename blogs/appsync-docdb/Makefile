all: layer-blog.zip index.zip

clean:
	rm -rf layer-blog.zip index.zip nodejs

index.zip: index.js
	rm -f index.zip
	zip index.zip index.js

layer-blog.zip: package.json package-lock.json
	rm -rf nodejs layer-blog.zip
	mkdir -p nodejs
	cp package.json package-lock.json nodejs/
	cd nodejs && npm ci --omit=dev
	curl -fsSL -o nodejs/global-bundle.pem https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem
	zip -r layer-blog.zip nodejs/

.PHONY: all clean
