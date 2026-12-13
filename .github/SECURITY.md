# Security

Report suspected security issues privately to [Droppey](mailto:ayodeji@droppey.com). Include the affected component, version and a description of the impact. Remove access keys, personal information and production data from examples. Please keep reports out of public issues and pull requests.

## Maintaining this repository

- Review dependency and configuration changes before merging.
- Use the minimum permissions required for automation and pin external actions to reviewed commit hashes.
- Keep secrets in the deployment platform’s secret store. Use synthetic data for examples. If a secret is exposed, revoke it and check access logs. Removing a file alone does not invalidate a credential.
