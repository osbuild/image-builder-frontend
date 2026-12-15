export const S3_UPLOAD_OPTIONS = {
  upload_request: {
    type: 'aws.s3' as const,
    options: {},
  },
};

export const OCI_UPLOAD_OPTIONS = {
  upload_request: {
    type: 'oci.objectstorage' as const,
    options: {},
  },
};
