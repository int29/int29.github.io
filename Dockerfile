FROM ruby:3.3.13-bookworm

WORKDIR /srv/jekyll
RUN gem install bundler -v 2.5.22 --no-document

EXPOSE 4000
CMD ["sh", "-c", "bundle install && bundle exec jekyll serve --host 0.0.0.0 --force_polling"]
